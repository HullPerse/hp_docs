import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import type { DesignMode, Layer, Recipe } from "./types.ts";
import { selectMany, selectOption, type SelectOption } from "./menu.ts";

export interface PromptAnswers {
  name: string;
  description: string;
  recipe: Recipe;
  layers: Layer[];
  design: DesignMode;
}

interface PromptDefaults {
  name: string;
  description: string;
  recipe: Recipe;
  layers: Layer[];
  design: DesignMode;
}

const RECIPE_OPTIONS: readonly SelectOption<Recipe>[] = [
  {
    value: "compact",
    label: "compact",
    description: "Root web app + server/ + packages/*",
  },
  {
    value: "split",
    label: "split",
    description: "apps/web + apps/server + packages/*",
  },
];

const LAYER_OPTIONS: readonly SelectOption<Layer>[] = [
  { value: "web", label: "web", description: "React + Vite frontend" },
  { value: "api", label: "api", description: "Elysia API server" },
  { value: "db", label: "db", description: "Drizzle + SQLite persistence (requires api)" },
  { value: "wasm", label: "wasm", description: "Rust/WASM workspace" },
  { value: "hp-utils", label: "hp-utils", description: "Local @hullperse/hp_utils starter package" },
];

const DESIGN_OPTIONS: readonly SelectOption<DesignMode>[] = [
  { value: "neutral", label: "neutral", description: "Neutral starter visual baseline" },
  { value: "existing", label: "existing", description: "Preserve an existing visual language" },
];

async function ask(question: string): Promise<string> {
  const rl = createInterface({ input: stdin, output: stdout });
  try {
    return (await rl.question(question)).trim();
  } finally {
    rl.close();
  }
}

function validateLayers(recipe: Recipe, layers: readonly Layer[]): string | null {
  if (layers.length === 0) return "Select at least one layer.";
  if (recipe === "compact" && !layers.includes("web")) {
    return "Compact requires web. Select web or use split.";
  }
  if (layers.includes("db") && !layers.includes("api")) {
    return "The db layer requires api.";
  }
  return null;
}

export async function promptOptions(defaults: PromptDefaults, showDesign: boolean): Promise<PromptAnswers> {
  const name = (await ask(`? Project name [${defaults.name}]: `)) || defaults.name;
  const description = (await ask(`? Description [${defaults.description}]: `)) || defaults.description;

  const recipe = await selectOption({
    message: "Recipe",
    options: RECIPE_OPTIONS,
    initialValue: defaults.recipe,
  });

  const layers = await selectMany({
    message: "Layers",
    options: LAYER_OPTIONS,
    initialValues: defaults.layers,
    validate: (values) => validateLayers(recipe, values),
  });

  let design = defaults.design;
  if (showDesign && layers.includes("web")) {
    design = await selectOption({
      message: "Design mode",
      options: DESIGN_OPTIONS,
      initialValue: defaults.design,
    });
  }

  return { name, description, recipe, layers, design };
}
