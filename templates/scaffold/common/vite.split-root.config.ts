import { defineConfig } from "vite-plus";
import { lintConfig } from "./tooling/lint/lint.config.ts";

export default defineConfig({
  lint: lintConfig,
});
