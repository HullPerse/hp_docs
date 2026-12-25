import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import type { DesignMode, Layer, Recipe } from "./types.ts";
import { LAYERS } from "./args.ts";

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

async function ask(question: string): Promise<string> {
  const rl = createInterface({ input: stdin, output: stdout });
  try {
    return (await rl.question(question)).trim();
  } finally {
    rl.close();
  }
}

function parseList(value: string, fallback: Layer[]): Layer[] {
  if (!value) return fallback;
  const items = value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  const invalid = items.filter((item) => !LAYERS.includes(item as Layer));
  if (invalid.length > 0 || items.length === 0) {
    throw new Error(`Unknown layer: ${invalid.join(", ") || value}`);
  }
  return items as Layer[];
}

export async function promptOptions(defaults: PromptDefaults, showDesign: boolean): Promise<PromptAnswers> {
  const name = (await ask(`Project name [${defaults.name}]: `)) || defaults.name;
  const description = (await ask(`Description [${defaults.description}]: `)) || defaults.description;
  const recipeInput = await ask(`Recipe compact|split [${defaults.recipe}]: `);
  const recipe = (recipeInput || defaults.recipe) as Recipe;
  if (recipe !== "compact" && recipe !== "split") throw new Error("Recipe must be compact or split");
  const layers = parseList(
    await ask(`Layers (${LAYERS.join(", ")}) [${defaults.layers.join(", ")}]: `),
    defaults.layers,
  );
  if (recipe === "compact" && !layers.includes("web")) {
    throw new Error("The compact recipe requires the web layer. Use split for API-only projects.");
  }
  if (layers.includes("db") && !layers.includes("api")) {
    throw new Error("The db layer requires the api layer.");
  }
  let design = defaults.design;
  if (showDesign && layers.includes("web")) {
    const designInput = await ask(`Design mode neutral|existing [${defaults.design}]: `);
    design = (designInput || defaults.design) as DesignMode;
    if (design !== "neutral" && design !== "existing") {
      throw new Error("Design mode must be neutral or existing");
    }
  }
  return { name, description, recipe, layers, design };
}
