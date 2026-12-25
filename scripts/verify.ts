import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dir, "..");
const tempRoot = mkdtempSync(join(tmpdir(), "hp-docs-verify-"));
let failures = 0;

function check(condition: boolean, message: string): void {
  if (condition) {
    console.log(`  ok: ${message}`);
    return;
  }
  failures += 1;
  console.error(`  FAIL: ${message}`);
}

function runCli(args: string[]): { status: number | null; stdout: string; stderr: string } {
  const result = spawnSync(process.execPath, ["cli/index.ts", ...args], {
    cwd: root,
    encoding: "utf8",
  });
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}

function createFixture(args: string[]): { dir: string; report: Record<string, unknown> } {
  const dir = join(tempRoot, `fixture-${Date.now()}-${Math.floor(Math.random() * 10000)}`);
  const result = runCli(["create", dir, ...args, "--yes", "--json"]);
  if (result.status !== 0) {
    throw new Error(`create failed: ${result.stderr || result.stdout}`);
  }
  return { dir, report: JSON.parse(result.stdout) as Record<string, unknown> };
}

function walk(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else files.push(full);
  }
  return files;
}

function noTemplateLeaks(dir: string): boolean {
  return walk(dir).every((file) => {
    if (!/\.(md|ts|tsx|json|mjs|html|toml|css|yml|yaml)$/.test(file)) return true;
    const text = readFileSync(file, "utf8");
    return !(/\{\{#[a-zA-Z]/.test(text) || /\{\{[A-Z][A-Z0-9_]*\}\}/.test(text));
  });
}

try {
  console.log("verify: help and version");
  check(runCli(["--help"]).status === 0, "help exits 0");
  check(runCli(["--version"]).stdout.trim() === "2.0.0", "version is 2.0.0");

  console.log("verify: compact fixture");
  const compact = createFixture([
    "--name",
    "Compact Verify",
    "--recipe",
    "compact",
    "--layers",
    "web,api,db,hp-utils",
  ]);
  check(existsSync(join(compact.dir, "AGENTS.md")), "AGENTS.md exists");
  check(existsSync(join(compact.dir, ".docs/DEVELOPMENT.md")), "DEVELOPMENT.md exists");
  check(existsSync(join(compact.dir, ".docs/DECISIONS.md")), "DECISIONS.md exists");
  check(existsSync(join(compact.dir, "scripts/lint/lint.config.ts")), "compact lint config exists");
  check(existsSync(join(compact.dir, ".zed/settings.json")), "compact editor config exists");
  check(existsSync(join(compact.dir, "packages/hp-utils/src/attempt/attempt.ts")), "hp-utils starter exists");
  check(existsSync(join(compact.dir, ".agents/skills/hp-docs/SKILL.md")), "hp-docs skill installed");
  check(!existsSync(join(compact.dir, ".agents/skills/scandinavian-design")), "scandinavian-design is excluded");
  check(walk(join(compact.dir, ".agents/skills")).filter((file) => file.endsWith("SKILL.md")).length === 13, "13 skills installed");
  check(noTemplateLeaks(compact.dir), "no unresolved template tags in compact fixture");

  console.log("verify: split fixture");
  const split = createFixture([
    "--name",
    "Split Verify",
    "--recipe",
    "split",
    "--layers",
    "web,api,wasm",
  ]);
  check(existsSync(join(split.dir, "apps/web/vite.config.ts")), "split web config exists");
  check(existsSync(join(split.dir, "apps/server/src/app.server.ts")), "split server entry exists");
  check(existsSync(join(split.dir, "packages/shared/src/health.schema.ts")), "shared package exists");
  check(existsSync(join(split.dir, "tooling/lint/lint.config.ts")), "split lint config exists");
  check(existsSync(join(split.dir, ".zed/settings.json")), "split editor config exists");
  check(existsSync(join(split.dir, "wasm/Cargo.toml")), "wasm workspace exists");
  check(existsSync(join(split.dir, ".docs/PERFORMANCE.md")), "wasm enables PERFORMANCE.md");
  check(noTemplateLeaks(split.dir), "no unresolved template tags in split fixture");

  console.log("verify: init dry-run and clean init");
  const dry = runCli(["init", compact.dir, "--dry-run", "--json"]);
  check(dry.status === 0, "init dry-run exits 0");
  const dryReport = JSON.parse(dry.stdout) as { conflicts?: unknown[]; filesWritten?: number; recipe?: string };
  check(dryReport.recipe === "compact", "init detects compact recipe");
  check(dryReport.filesWritten === 0, "dry-run writes nothing");
  check((dryReport.conflicts ?? []).length > 0, "dry-run reports existing-file conflicts");

  const cleanFixture = createFixture(["--name", "Init Verify", "--recipe", "compact", "--layers", "web"]);
  const sourceFile = join(cleanFixture.dir, "src/main.tsx");
  const before = readFileSync(sourceFile, "utf8");
  rmSync(join(cleanFixture.dir, ".docs"), { recursive: true, force: true });
  rmSync(join(cleanFixture.dir, ".agents"), { recursive: true, force: true });
  rmSync(join(cleanFixture.dir, "AGENTS.md"), { force: true });
  rmSync(join(cleanFixture.dir, "scripts/lint"), { recursive: true, force: true });
  const init = runCli(["init", cleanFixture.dir, "--yes", "--json"]);
  check(init.status === 0, "clean init exits 0");
  check(existsSync(join(cleanFixture.dir, ".docs/DEVELOPMENT.md")), "clean init creates docs");
  check(existsSync(join(cleanFixture.dir, "scripts/lint/lint.config.ts")), "clean init creates lint config");
  check(readFileSync(sourceFile, "utf8") === before, "source file untouched");
  check(readFileSync(join(cleanFixture.dir, ".docs/hp-docs.meta.json"), "utf8").includes('"mode": "init"'), "meta records init mode");
} finally {
  rmSync(tempRoot, { recursive: true, force: true });
}

if (failures > 0) {
  console.error(`verify: ${failures} check(s) failed`);
  process.exit(1);
}
console.log("verify: all checks passed");
