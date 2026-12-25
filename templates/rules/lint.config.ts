import type { UserConfig } from "vite-plus";
import { ViteRules } from "./rules.config.ts";

export const lintConfig = {
  ignorePatterns: [
    "**/dist/**",
    "**/node_modules/**",
    "wasm/web/**",
    "**/wasm/web/**",
    ".agents/skills/**",
    "packages/**/generated/**",
    "{{LINT_DIR}}/**",
  ],
  plugins: ["react", "typescript", "oxc"],
  jsPlugins: [
    { name: "project", specifier: "./{{LINT_DIR}}/project.plugin.mjs" },
    { name: "shadcn", specifier: "@shadcn/lint" },
    { name: "@stylistic", specifier: "@stylistic/eslint-plugin" },
    { name: "react-doctor", specifier: "oxlint-plugin-react-doctor" },
    { name: "query", specifier: "oxlint-plugin-query" },
    { name: "vite-plus", specifier: "vite-plus/oxlint-plugin" },
  ],
  rules: ViteRules,
  overrides: [
    {
      files: {{LINT_ID_LENGTH_EXEMPT_FILES}},
      rules: { "eslint/id-length": "off" },
    },
    {{#unless hpUtils}}
    {
      files: ["**/*.{js,jsx,ts,tsx}"],
      rules: { "project/prefer-attempt": "off" },
    },
    {{/unless}}
    {{#if hpUtils}}
    {
      files: ["packages/hp-utils/src/attempt/attempt.ts"],
      rules: { "project/prefer-attempt": "off" },
    },
    {
      files: ["packages/hp-utils/src/**/*.ts"],
      rules: {
        "@stylistic/padding-line-between-statements": "off",
        "eslint/no-nested-ternary": "off",
        "project/no-const-assertion": "off",
        "typescript/consistent-type-assertions": "off",
        "typescript/no-meaningless-void-operator": "off",
      },
    },
    {{/if}}
    {{#if web}}
    {
      files: {{LINT_SOURCE_FILES}},
      rules: {
        "project/no-comments": "warn",
        "project/explicit-react-hook-types": "warn",
        "project/types-directory": "warn",
      },
    },
    {{/if}}
    {{#if webAndApi}}
    {
      files: {{LINT_SERVER_BROWSER_FILES}},
      rules: {
        "eslint/no-restricted-imports": [
          "error",
          {
            patterns: [
              {
                regex: {{LINT_SERVER_IMPORT_REGEX}},
                allowTypeImports: true,
                message: "Use the API client to access server code. Type-only imports are allowed.",
              },
            ],
          },
        ],
      },
    },
    {{/if}}
  ],
  options: {
    typeAware: true,
    typeCheck: true,
  },
} satisfies NonNullable<UserConfig["lint"]>;
