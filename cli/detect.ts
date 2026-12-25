import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Layer, Recipe } from "./types.ts";

export interface DetectedProject {
  recipe: Recipe;
  layers: Layer[];
  name?: string;
  description?: string;
  markers: string[];
}

function exists(root: string, path: string): boolean {
  return existsSync(join(root, path));
}

function readJson(root: string, path: string): Record<string, unknown> | null {
  const full = join(root, path);
  if (!existsSync(full)) return null;
  try {
    return JSON.parse(readFileSync(full, "utf8")) as Record<string, unknown>;
  } catch {
    return null;
  }
}

function hasPackageDependency(pkg: Record<string, unknown> | null, name: string): boolean {
  if (!pkg) return false;
  for (const field of ["dependencies", "devDependencies", "peerDependencies"]) {
    const deps = pkg[field];
    if (deps && typeof deps === "object" && name in deps) return true;
  }
  return false;
}

function readWorkspacePackages(root: string): string[] {
  const packagesDir = join(root, "packages");
  if (!existsSync(packagesDir)) return [];
  return readdirSync(packagesDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
}

export function detectExistingProject(root: string): DetectedProject | null {
  const rootPackage = readJson(root, "package.json");
  if (!rootPackage) return null;

  const hasApps =
    exists(root, "apps/web/package.json") ||
    exists(root, "apps/server/package.json") ||
    exists(root, "apps");
  const hasRootSource = exists(root, "src");
  const recipe: Recipe = hasApps && !hasRootSource ? "split" : "compact";
  const markers: string[] = [];

  const webPackage =
    recipe === "split" ? readJson(root, "apps/web/package.json") : rootPackage;
  const hasRootVitePlus = hasPackageDependency(rootPackage, "vite-plus");
  const hasWebVitePlus = Boolean(webPackage && hasPackageDependency(webPackage, "vite-plus"));
  if (webPackage && hasPackageDependency(webPackage, "react") && hasWebVitePlus) {
    markers.push("web");
  } else if (webPackage && hasPackageDependency(webPackage, "react") && !hasRootVitePlus) {
    markers.push("missing-vite-plus");
  }

  const serverPackage =
    recipe === "split" ? readJson(root, "apps/server/package.json") : rootPackage;
  const hasServer =
    (serverPackage && hasPackageDependency(serverPackage, "elysia")) ||
    exists(root, "server/index.server.ts") ||
    exists(root, "apps/server/src/index.server.ts");
  if (hasServer) markers.push("api");

  const hasDb =
    (serverPackage && hasPackageDependency(serverPackage, "drizzle-orm")) ||
    exists(root, "server/db/schema.db.ts") ||
    exists(root, "apps/server/src/db/schema.db.ts");
  if (hasDb) markers.push("db");

  const hasWasm = exists(root, "wasm/Cargo.toml");
  if (hasWasm) markers.push("wasm");

  const workspacePackages = readWorkspacePackages(root);
  const hasHpUtils =
    workspacePackages.some((name) => name.includes("hp-utils") || name.includes("hputils")) ||
    hasPackageDependency(rootPackage, "@hullperse/hp_utils");
  if (hasHpUtils) markers.push("hp-utils");

  if (!hasRootVitePlus && !hasWebVitePlus && !markers.includes("missing-vite-plus")) {
    markers.push("missing-vite-plus");
  }

  const scripts = rootPackage.scripts;
  if (scripts && typeof scripts === "object" && "lint" in scripts) {
    const lint = (scripts as Record<string, unknown>).lint;
    if (typeof lint === "string" && lint.includes("vp ")) markers.push("vite-plus-lint");
  }

  const layers = (["web", "api", "db", "wasm", "hp-utils"] as Layer[]).filter((layer) =>
    markers.includes(layer),
  );

  const name = typeof rootPackage.name === "string" ? rootPackage.name : undefined;
  const description =
    typeof rootPackage.description === "string" ? rootPackage.description : undefined;

  return { recipe, layers, name, description, markers };
}

export function validateHullPerseStack(detected: DetectedProject): string[] {
  const problems: string[] = [];
  if (detected.markers.includes("missing-vite-plus")) {
    problems.push("Vite Plus is not present. hp_docs v2 supports only the HullPerse stack.");
  }
  if (detected.layers.length === 0) {
    problems.push("Could not detect a HullPerse layer (web, api, db, wasm, hp-utils).");
  }
  return problems;
}

export function targetDirIsEmpty(root: string): boolean {
  if (!existsSync(root)) return true;
  return readdirSync(root).length === 0;
}
