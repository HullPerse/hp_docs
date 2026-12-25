import { spawnSync } from "node:child_process";
import { basename, resolve } from "node:path";
import { stdin } from "node:process";
import { CliError, LAYERS, parseCli } from "./args.ts";
import { createProjectContext, VERSION } from "./context.ts";
import { detectExistingProject, targetDirIsEmpty, validateHullPerseStack } from "./detect.ts";
import { buildPlan } from "./plan.ts";
import { promptOptions } from "./prompts.ts";
import type { CliOptions, DesignMode, Layer, ProjectContext, Recipe } from "./types.ts";
import { applyPlan } from "./write.ts";

export const HELP = `hp-docs ${VERSION}

HullPerse documentation, lint and project scaffolding.

Usage:
  hp-docs create [dir] [options]   Create a new HullPerse project
  hp-docs init [dir] [options]     Add docs, rules, lint and skills to an existing HullPerse project

Options:
  --name <name>                    Project display name
  --description <text>             Project description
  --recipe compact|split           Repository layout
  --layers <list>                  Comma-separated: ${LAYERS.join(", ")}
  --design neutral|existing        Visual baseline for web projects
  --performance                    Generate PERFORMANCE.md even without wasm
  --yes, -y                        Accept defaults without prompting
  --interactive                    Ask questions even when flags are present (arrow-key menus)
  --dry-run                        Show the plan without writing files
  --json                           Print a machine-readable report
  --force                          Overwrite conflicting files
  --install                        Run bun install after create
  --help, -h                       Show this help
  --version, -v                    Print the version

Examples:
  bunx @hullperse/hp-docs create my-app --recipe compact --layers web,api,db --yes
  bunx @hullperse/hp-docs create my-app --recipe split --layers web,api,hp-utils --yes
  bunx @hullperse/hp-docs init --dry-run --json
`;

interface Report {
  ok: boolean;
  version: string;
  mode: "create" | "init";
  targetRoot: string;
  recipe: Recipe;
  layers: Layer[];
  design: DesignMode;
  dryRun: boolean;
  filesWritten: number;
  plannedFiles: string[];
  conflicts: { path: string; reason: string }[];
  manualSteps: string[];
  installed: boolean;
}

function isInteractive(opts: CliOptions): boolean {
  if (opts.yes) return false;
  if (opts.interactive) return true;
  return opts.provided.size === 0 && stdin.isTTY === true;
}

function defaultDescription(): string {
  return "A HullPerse project generated with hp_docs.";
}

function validateLayers(recipe: Recipe, layers: Layer[]): void {
  if (layers.length === 0) throw new CliError("At least one layer is required");
  if (recipe === "compact" && !layers.includes("web")) {
    throw new CliError("The compact recipe requires the web layer. Use --recipe split for API-only projects.");
  }
  if (layers.includes("db") && !layers.includes("api")) {
    throw new CliError("The db layer requires the api layer");
  }
}

function printReport(opts: CliOptions, plan: ReturnType<typeof buildPlan>, report: Report): void {
  if (opts.json) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  const action = report.dryRun ? "Would write" : "Wrote";
  console.log(`hp-docs ${report.version} (${report.mode}, ${report.recipe})`);
  console.log(`Target: ${report.targetRoot}`);
  console.log(`Layers: ${report.layers.join(", ")}`);
  console.log(`${action} ${report.dryRun ? plan.files.length : report.filesWritten} files`);

  if (report.dryRun) {
    console.log("\nPlanned files:");
    for (const file of plan.files) console.log(`  + ${file.path}`);
  }
  if (report.conflicts.length > 0) {
    console.log("\nConflicts:");
    for (const conflict of report.conflicts) console.log(`  ! ${conflict.path}: ${conflict.reason}`);
    console.log("Nothing was written. Re-run with --force to overwrite or resolve conflicts manually.");
  }
  if (report.manualSteps.length > 0) {
    console.log("\nNext steps:");
    for (const step of report.manualSteps) console.log(`  - ${step}`);
  }
  if (report.installed) console.log("\nDependencies installed.");
  else if (report.mode === "create" && !report.dryRun) {
    console.log(`\nNext: cd "${report.targetRoot}" && bun install`);
  }
}

async function resolveCreateOptions(opts: CliOptions, root: string): Promise<{
  name: string;
  description: string;
  recipe: Recipe;
  layers: Layer[];
  design: DesignMode;
}> {
  const fallbackName = basename(root) || "hp-project";
  const defaults = {
    name: opts.name ?? fallbackName,
    description: opts.description ?? defaultDescription(),
    recipe: opts.recipe ?? "compact",
    layers: opts.layers ?? (["web", "api"] as Layer[]),
    design: opts.design ?? "neutral",
  };

  if (!isInteractive(opts)) return defaults;
  const answers = await promptOptions(defaults, true);
  return {
    name: opts.name ?? answers.name,
    description: opts.description ?? answers.description,
    recipe: opts.recipe ?? answers.recipe,
    layers: opts.layers ?? answers.layers,
    design: opts.design ?? answers.design,
  };
}

async function resolveInitOptions(opts: CliOptions, root: string): Promise<{
  name: string;
  description: string;
  recipe: Recipe;
  layers: Layer[];
  design: DesignMode;
}> {
  const detected = detectExistingProject(root);
  if (!detected) {
    throw new CliError("No package.json found. Use `hp-docs create` for a new project.");
  }
  const stackProblems = validateHullPerseStack(detected);
  if (stackProblems.length > 0) {
    throw new CliError(`Unsupported project. ${stackProblems.join(" ")}`);
  }

  const defaults = {
    name: opts.name ?? detected.name ?? basename(root),
    description: opts.description ?? detected.description ?? defaultDescription(),
    recipe: opts.recipe ?? detected.recipe,
    layers: opts.layers ?? detected.layers,
    design: opts.design ?? "existing",
  };

  if (!isInteractive(opts)) return defaults;
  const answers = await promptOptions(defaults, false);
  return {
    name: opts.name ?? answers.name,
    description: opts.description ?? answers.description,
    recipe: opts.recipe ?? answers.recipe,
    layers: opts.layers ?? answers.layers,
    design: opts.design ?? answers.design,
  };
}

export async function runCli(argv: string[]): Promise<number> {
  const opts = parseCli(argv);

  if (opts.help || opts.command === "help") {
    console.log(HELP);
    return 0;
  }
  if (opts.version || opts.command === "version") {
    console.log(VERSION);
    return 0;
  }
  if (opts.command !== "create" && opts.command !== "init") {
    throw new CliError(`Unsupported command: ${opts.command}`);
  }

  const root = resolve(process.cwd(), opts.targetDir);

  if (opts.command === "create" && !targetDirIsEmpty(root) && !opts.force && !opts.dryRun) {
    throw new CliError(`Target directory is not empty: ${root}. Use --force to merge into it.`);
  }

  const resolved =
    opts.command === "create" ? await resolveCreateOptions(opts, root) : await resolveInitOptions(opts, root);

  validateLayers(resolved.recipe, resolved.layers);

  const performance = opts.performance || resolved.layers.includes("wasm");
  const ctx: ProjectContext = createProjectContext({
    mode: opts.command,
    name: resolved.name,
    description: resolved.description,
    recipe: resolved.recipe,
    layers: resolved.layers,
    design: resolved.design,
    performance,
    version: VERSION,
  });

  const plan = buildPlan(ctx, root, opts.force);
  const blockingConflicts = plan.conflicts.length > 0 && !opts.force && !opts.dryRun;

  if (!blockingConflicts && !opts.dryRun) {
    applyPlan(root, plan);
  }

  let installed = false;
  if (opts.install && opts.command === "create" && !opts.dryRun && !blockingConflicts) {
    const result = spawnSync("bun", ["install"], {
      cwd: root,
      stdio: "inherit",
      shell: process.platform === "win32",
    });
    installed = result.status === 0;
    if (!installed) throw new CliError("bun install failed");
  }

  const report: Report = {
    ok: !blockingConflicts,
    version: VERSION,
    mode: opts.command,
    targetRoot: root,
    recipe: ctx.recipe,
    layers: [...ctx.layers],
    design: ctx.design,
    dryRun: opts.dryRun,
    filesWritten: blockingConflicts || opts.dryRun ? 0 : plan.files.length,
    plannedFiles: plan.files.map((file) => file.path),
    conflicts: plan.conflicts,
    manualSteps: plan.manualSteps,
    installed,
  };

  printReport(opts, plan, report);
  return blockingConflicts ? 1 : 0;
}
