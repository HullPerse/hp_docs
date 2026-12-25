import { cpSync, existsSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";

const root = resolve(import.meta.dir, "..");
const source = join(root, "skills");
const mirror = join(root, ".agents", "skills");

function list(rootDir: string, dir = rootDir): string[] {
  const result: string[] = [];
  for (const name of readdirSync(dir).sort()) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) result.push(...list(rootDir, full));
    else result.push(relative(rootDir, full).replaceAll("\\", "/"));
  }
  return result;
}

rmSync(mirror, { recursive: true, force: true });
cpSync(source, mirror, { recursive: true });

const sourceFiles = list(source);
const mirrorFiles = list(mirror);
const missing = sourceFiles.filter((file) => !mirrorFiles.includes(file));
const extra = mirrorFiles.filter((file) => !sourceFiles.includes(file));
const changed = sourceFiles.filter(
  (file) => !missing.includes(file) && readFileSync(join(source, file), "utf8") !== readFileSync(join(mirror, file), "utf8"),
);

if (missing.length || extra.length || changed.length || !existsSync(mirror)) {
  console.error("Skill mirror mismatch", { missing, extra, changed });
  process.exit(1);
}

console.log(`OK: ${sourceFiles.length} skill files mirrored to .agents/skills.`);
