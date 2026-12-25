import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { PlanResult } from "./types.ts";

export function applyPlan(root: string, plan: PlanResult): number {
  let written = 0;
  for (const file of plan.files) {
    const fullPath = join(root, file.path);
    mkdirSync(dirname(fullPath), { recursive: true });
    writeFileSync(fullPath, file.content, "utf8");
    written += 1;
  }
  return written;
}
