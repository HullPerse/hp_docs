import type { ProjectContext } from "./types.ts";
import type { PlannedFile } from "./types.ts";
import { readTemplate } from "./files.ts";

function jsonArray(values: string[]): string {
  return JSON.stringify(values);
}

export function buildRulesFiles(ctx: ProjectContext): PlannedFile[] {
  const vars: Record<string, string | boolean> = {
    LINT_DIR: ctx.lintDir,
    hpUtils: ctx.layers.has("hp-utils"),
    web: ctx.layers.has("web"),
    api: ctx.layers.has("api"),
    webAndApi: ctx.layers.has("web") && ctx.layers.has("api"),
    LINT_ID_LENGTH_EXEMPT_FILES: jsonArray(
      ctx.recipe === "compact"
        ? ["packages/**/*.{js,jsx,ts,tsx}", "src/config/**/*.{js,jsx,ts,tsx}"]
        : ["packages/**/*.{js,jsx,ts,tsx}", "apps/*/src/config/**/*.{js,jsx,ts,tsx}"],
    ),
    LINT_SOURCE_FILES: jsonArray(
      ctx.recipe === "compact"
        ? ["src/**/*.{js,jsx,ts,tsx}"]
        : ["apps/web/src/**/*.{js,jsx,ts,tsx}"],
    ),
    LINT_SERVER_BROWSER_FILES: jsonArray(
      ctx.recipe === "compact"
        ? ["src/**/*.{js,jsx,ts,tsx}"]
        : ["apps/web/src/**/*.{js,jsx,ts,tsx}"],
    ),
    LINT_SERVER_IMPORT_REGEX: JSON.stringify(
      ctx.recipe === "compact"
        ? "^(?:@server/|(?:@/|\\.{1,2}/)(?:[^/]+/)*server/)"
        : `^@${ctx.slug}/server(?:/|$)`,
    ),
  };

  return [
    {
      path: `${ctx.lintDir}/rules.config.ts`,
      content: readTemplate("rules/rules.config.ts"),
    },
    {
      path: `${ctx.lintDir}/project.plugin.mjs`,
      content: readTemplate("rules/project.plugin.mjs"),
    },
    {
      path: `${ctx.lintDir}/lint.config.ts`,
      content: readTemplate("rules/lint.config.ts", vars),
    },
  ];
}
