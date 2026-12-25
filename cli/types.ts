export type Recipe = "compact" | "split";
export type Layer = "web" | "api" | "db" | "wasm" | "hp-utils";
export type DesignMode = "neutral" | "existing";
export type Command = "create" | "init" | "help" | "version";

export interface CliOptions {
  command: Command;
  targetDir: string;
  name?: string;
  description?: string;
  recipe?: Recipe;
  layers?: Layer[];
  design?: DesignMode;
  performance?: boolean;
  yes: boolean;
  interactive: boolean;
  dryRun: boolean;
  json: boolean;
  force: boolean;
  install: boolean;
  help: boolean;
  version: boolean;
  provided: Set<string>;
}

export interface ProjectContext {
  mode: "create" | "init";
  name: string;
  slug: string;
  description: string;
  recipe: Recipe;
  layers: Set<Layer>;
  design: DesignMode;
  performance: boolean;
  version: string;
  lintDir: string;
  sharedPackage: string | null;
  sharedDir: string | null;
}

export interface PlannedFile {
  path: string;
  content: string;
}

export interface Conflict {
  path: string;
  reason: string;
}

export interface PlanResult {
  files: PlannedFile[];
  conflicts: Conflict[];
  manualSteps: string[];
}
