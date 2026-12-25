import { parseArgs } from "node:util";
import type { CliOptions, Command, DesignMode, Layer, Recipe } from "./types.ts";

export const LAYERS: readonly Layer[] = ["web", "api", "db", "wasm", "hp-utils"];
const RECIPES: readonly Recipe[] = ["compact", "split"];
const DESIGNS: readonly DesignMode[] = ["neutral", "existing"];

export class CliError extends Error {}

function splitLayers(value: string): Layer[] {
  const items = value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (items.length === 0) throw new CliError("--layers must name at least one layer");

  return items.map((item) => {
    if (!LAYERS.includes(item as Layer)) {
      throw new CliError(`Unknown layer "${item}". Use: ${LAYERS.join(", ")}`);
    }
    return item as Layer;
  });
}

export function parseCli(argv: string[]): CliOptions {
  const parsed = parseArgs({
    args: argv,
    allowPositionals: true,
    strict: true,
    options: {
      help: { type: "boolean", short: "h" },
      version: { type: "boolean", short: "v" },
      name: { type: "string" },
      description: { type: "string" },
      recipe: { type: "string" },
      layers: { type: "string" },
      design: { type: "string" },
      performance: { type: "boolean" },
      yes: { type: "boolean", short: "y" },
      interactive: { type: "boolean" },
      "dry-run": { type: "boolean" },
      json: { type: "boolean" },
      force: { type: "boolean" },
      install: { type: "boolean" },
    },
  });

  const values = parsed.values as Record<string, string | boolean | undefined>;
  const provided = new Set(Object.keys(values));
  const [rawCommand, ...rest] = parsed.positionals;
  const command = (rawCommand ?? (values.help ? "help" : values.version ? "version" : "help")) as Command;

  if (!["create", "init", "help", "version"].includes(command)) {
    throw new CliError(`Unknown command "${command}". Use create or init.`);
  }
  if (rest.length > 1) throw new CliError("Only one target directory may be passed");

  const recipeRaw = typeof values.recipe === "string" ? values.recipe : undefined;
  if (recipeRaw && !RECIPES.includes(recipeRaw as Recipe)) {
    throw new CliError(`Unknown recipe "${recipeRaw}". Use compact or split.`);
  }

  const designRaw = typeof values.design === "string" ? values.design : undefined;
  if (designRaw && !DESIGNS.includes(designRaw as DesignMode)) {
    throw new CliError(`Unknown design mode "${designRaw}". Use neutral or existing.`);
  }

  return {
    command,
    targetDir: rest[0] ?? ".",
    name: typeof values.name === "string" ? values.name : undefined,
    description: typeof values.description === "string" ? values.description : undefined,
    recipe: recipeRaw as Recipe | undefined,
    layers: typeof values.layers === "string" ? splitLayers(values.layers) : undefined,
    design: designRaw as DesignMode | undefined,
    performance: values.performance === true,
    yes: values.yes === true,
    interactive: values.interactive === true,
    dryRun: values["dry-run"] === true,
    json: values.json === true,
    force: values.force === true,
    install: values.install === true,
    help: values.help === true,
    version: values.version === true,
    provided,
  };
}
