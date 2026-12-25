import { buildTemplateVars } from "./context.ts";
import { json, readTemplate } from "./files.ts";
import type { PlannedFile, ProjectContext } from "./types.ts";
import type { TemplateVars } from "./render.ts";

export function buildDocsFiles(ctx: ProjectContext, skills: PlannedFile[]): PlannedFile[] {
  const vars = buildTemplateVars(ctx);
  const files: PlannedFile[] = [];
  const add = (template: string, target: string, extraVars: TemplateVars = {}) => {
    files.push({ path: target, content: readTemplate(template, { ...vars, ...extraVars }) });
  };

  add("docs/AGENTS.md", "AGENTS.md");
  add("docs/DEVELOPMENT.md", ".docs/DEVELOPMENT.md");
  add("docs/TESTING.md", ".docs/TESTING.md");
  add("docs/SECURITY.md", ".docs/SECURITY.md");
  if (ctx.layers.has("web")) add("docs/DESIGN.md", ".docs/DESIGN.md");
  if (ctx.performance) add("docs/PERFORMANCE.md", ".docs/PERFORMANCE.md");
  add("docs/DECISIONS.md", ".docs/DECISIONS.md");
  add("docs/decisions-project.md", ".docs/decisions/project.md");
  add("docs/reviews-README.md", ".docs/reviews/README.md");

  files.push(
    ...skills,
    {
      path: ".docs/hp-docs.meta.json",
      content: json({
        package: "@hullperse/hp-docs",
        version: ctx.version,
        mode: ctx.mode,
        recipe: ctx.recipe,
        layers: [...ctx.layers].sort(),
        design: ctx.design,
        performance: ctx.performance,
        generated_files: [
          "AGENTS.md",
          ".docs/DEVELOPMENT.md",
          ".docs/TESTING.md",
          ".docs/SECURITY.md",
          ...(ctx.layers.has("web") ? [".docs/DESIGN.md"] : []),
          ...(ctx.performance ? [".docs/PERFORMANCE.md"] : []),
          ".docs/DECISIONS.md",
          ".docs/decisions/project.md",
          ".docs/reviews/README.md",
        ],
      }),
    },
  );

  return files;
}
