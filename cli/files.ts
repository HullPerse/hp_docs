import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { renderTemplate, type TemplateVars } from "./render.ts";
import type { PlannedFile } from "./types.ts";

export const PACKAGE_ROOT = resolve(import.meta.dir, "..");
export const TEMPLATE_ROOT = join(PACKAGE_ROOT, "templates");
export const SKILLS_ROOT = join(PACKAGE_ROOT, "skills");

export function readTemplate(relativePath: string, vars?: TemplateVars): string {
  const fullPath = join(TEMPLATE_ROOT, relativePath);
  const content = readFileSync(fullPath, "utf8").replaceAll("\r\n", "\n");
  return vars ? renderTemplate(content, vars) : content;
}

export function listFilesRecursive(root: string): string[] {
  const entries: string[] = [];

  for (const name of readdirSync(root)) {
    const fullPath = join(root, name);
    if (statSync(fullPath).isDirectory()) {
      entries.push(...listFilesRecursive(fullPath));
    } else {
      entries.push(fullPath);
    }
  }

  return entries;
}

export function collectSkillFiles(excluded: ReadonlySet<string>): PlannedFile[] {
  if (!existsSync(SKILLS_ROOT)) return [];
  const files: PlannedFile[] = [];

  for (const skillName of readdirSync(SKILLS_ROOT)) {
    if (excluded.has(skillName)) continue;
    const skillRoot = join(SKILLS_ROOT, skillName);
    if (!statSync(skillRoot).isDirectory()) continue;

    for (const fullPath of listFilesRecursive(skillRoot)) {
      const relativePath = relative(SKILLS_ROOT, fullPath).replaceAll("\\", "/");
      files.push({
        path: `.agents/skills/${relativePath}`,
        content: readFileSync(fullPath, "utf8").replaceAll("\r\n", "\n"),
      });
    }
  }

  return files;
}

export function json(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}
