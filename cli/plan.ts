import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { buildDocsFiles } from "./docs.ts";
import { collectSkillFiles } from "./files.ts";
import { buildRulesFiles } from "./rules.ts";
import { buildScaffoldFiles } from "./scaffold.ts";
import type { Conflict, PlanResult, PlannedFile, ProjectContext } from "./types.ts";

export const EXCLUDED_SKILLS = new Set(["scandinavian-design"]);

export function buildPlan(ctx: ProjectContext, targetRoot: string, force: boolean): PlanResult {
  const files: PlannedFile[] = [];
  const skills = collectSkillFiles(EXCLUDED_SKILLS);

  if (ctx.mode === "create") {
    files.push(...buildScaffoldFiles(ctx));
  }
  files.push(...buildDocsFiles(ctx, skills));
  files.push(...buildRulesFiles(ctx));

  const unique = new Map<string, PlannedFile>();
  for (const file of files) unique.set(file.path, file);

  const conflicts: Conflict[] = [];
  const planned: PlannedFile[] = [];

  for (const file of unique.values()) {
    const fullPath = join(targetRoot, file.path);
    if (!existsSync(fullPath)) {
      planned.push(file);
      continue;
    }
    const existing = readFileSync(fullPath, "utf8");
    if (existing === file.content) continue;
    if (force) {
      planned.push(file);
    } else {
      conflicts.push({ path: file.path, reason: "File already exists with different content" });
    }
  }

  const manualSteps: string[] = [];
  if (ctx.mode === "init") {
    manualSteps.push(
      `Wire the copied lint preset from ${ctx.lintDir}/lint.config.ts into the root vite.config.ts and keep the scripts in package.json aligned with the commands in .docs/DEVELOPMENT.md.`,
    );
    manualSteps.push("Review and complete project-specific sections in .docs/SECURITY.md and .docs/DESIGN.md (when present); static rules are already filled.");
  }
  if (ctx.mode === "create" && ctx.layers.has("api")) {
    manualSteps.push("Start the API and web processes with `bun dev` after installing dependencies.");
  }
  if (!ctx.layers.has("hp-utils")) {
    manualSteps.push("The prefer-attempt lint rule is disabled until a fallible-work helper (such as @hullperse/hp_utils/attempt) is added.");
  }

  return { files: planned, conflicts, manualSteps };
}

export function resolvePlanRoot(targetDir: string): string {
  return resolve(process.cwd(), targetDir);
}
