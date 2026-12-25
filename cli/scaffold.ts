import { json, readTemplate } from "./files.ts";
import type { PlannedFile, ProjectContext } from "./types.ts";
import type { TemplateVars } from "./render.ts";

const V = {
  react: "^19.3.1",
  reactDom: "^19.3.1",
  reactTypes: "^19.3.4",
  reactDomTypes: "^19.3.0",
  tanstackQuery: "^5.108.9",
  tanstackRouter: "^1.172.1",
  tailwind: "^4.3.5",
  tailwindVite: "^4.3.5",
  viteReact: "^6.4.0",
  oxcTransformReact: "^0.164.0",
  elysia: "2.0.0-rc.9",
  zod: "^4.6.7",
  drizzle: "^0.45.4",
  drizzleKit: "^0.31.11",
  bunTypes: "^1.5.0",
  nodeTypes: "^26.6.12",
  typescript: "^7.1.2",
  shadcnLint: "^0.2.5",
  stylistic: "^6.1.1",
  queryPlugin: "^0.3.0",
  reactDoctor: "^0.9.23",
};

const CATALOG = {
  vite: "npm:@voidzero-dev/vite-plus-core@8.4.5000",
  "vite-plus": "1.12.0",
};

const LINT_DEV_DEPS = {
  "@shadcn/lint": V.shadcnLint,
  "@stylistic/eslint-plugin": V.stylistic,
  "oxlint-plugin-query": V.queryPlugin,
  "oxlint-plugin-react-doctor": V.reactDoctor,
};

function lintDeps(): Record<string, string> {
  return {
    ...LINT_DEV_DEPS,
    typescript: V.typescript,
  };
}

function rootDevDeps(ctx: ProjectContext): Record<string, string> {
  const deps: Record<string, string> = {
    ...lintDeps(),
    "@types/bun": V.bunTypes,
    "@types/node": V.nodeTypes,
    "vite-plus": "catalog:",
  };
  if (ctx.layers.has("db")) deps["drizzle-kit"] = V.drizzleKit;
  if (ctx.recipe === "split") deps.vite = "catalog:";
  return deps;
}

function webPackage(ctx: ProjectContext): Record<string, unknown> {
  const name = ctx.recipe === "compact" ? ctx.slug : `@${ctx.slug}/web`;
  const deps: Record<string, string> = {
    "@tanstack/react-query": V.tanstackQuery,
    "@tanstack/react-router": V.tanstackRouter,
    "@tailwindcss/vite": V.tailwindVite,
    react: V.react,
    "react-dom": V.reactDom,
    tailwindcss: V.tailwind,
  };
  if (ctx.sharedPackage) deps[ctx.sharedPackage] = "workspace:*";
  if (ctx.layers.has("hp-utils")) deps["@hullperse/hp_utils"] = "workspace:*";
  if (ctx.layers.has("api") && !ctx.sharedPackage) deps.zod = V.zod;
  const devDeps: Record<string, string> = {
    "@types/react": V.reactTypes,
    "@types/react-dom": V.reactDomTypes,
    "@vitejs/plugin-react": V.viteReact,
    "oxc-transform-react": V.oxcTransformReact,
    vite: "catalog:",
    "vite-plus": "catalog:",
  };
  const pkg: Record<string, unknown> = {
    name,
    version: "0.0.0",
    private: true,
    type: "module",
    scripts: {
      dev: "vp dev",
      build: "vp build",
      preview: "vp preview",
    },
    dependencies: deps,
    devDependencies: devDeps,
  };
  if (ctx.recipe === "compact") {
    pkg.catalog = CATALOG;
    pkg.overrides = { vite: "catalog:" };
    pkg.engines = { bun: ">=1.5.0" };
  }
  return pkg;
}

function serverPackage(ctx: ProjectContext): Record<string, unknown> {
  const name = `@${ctx.slug}/server`;
  const deps: Record<string, string> = {
    elysia: V.elysia,
  };
  if (ctx.sharedPackage) deps[ctx.sharedPackage] = "workspace:*";
  else deps.zod = V.zod;
  if (ctx.layers.has("hp-utils")) deps["@hullperse/hp_utils"] = "workspace:*";
  if (ctx.layers.has("db")) deps["drizzle-orm"] = V.drizzle;
  return {
    name,
    version: "0.0.0",
    private: true,
    type: "module",
    scripts: {
      dev: "bun run --watch src/index.server.ts",
      build: "bun build src/index.server.ts --target bun --outdir dist",
      start: "bun dist/index.server.js",
    },
    dependencies: deps,
    devDependencies: {
      "@types/bun": V.bunTypes,
    },
  };
}

function sharedPackage(ctx: ProjectContext): Record<string, unknown> {
  return {
    name: ctx.sharedPackage,
    version: "0.0.0",
    private: true,
    license: "MIT",
    type: "module",
    sideEffects: false,
    exports: {
      ".": "./src/index.ts",
      "./health": "./src/health.schema.ts",
    },
    dependencies: {
      zod: V.zod,
    },
  };
}

function hpUtilsPackage(): Record<string, unknown> {
  return {
    name: "@hullperse/hp_utils",
    version: "0.1.0",
    private: true,
    license: "MIT",
    type: "module",
    sideEffects: false,
    exports: {
      ".": "./src/index.ts",
      "./attempt": "./src/attempt/attempt.ts",
      "./signal": "./src/signal.ts",
      "./pacer": "./src/pacer.ts",
      "./hotkeys": "./src/hotkeys.ts",
      "./resize": "./src/resize.ts",
      "./logger": "./src/logger.ts",
    },
  };
}

function compactRootPackage(ctx: ProjectContext): Record<string, unknown> {
  const pkg = webPackage(ctx);
  const scripts: Record<string, string> = {
    dev: ctx.layers.has("api") ? "bun scripts/dev.script.ts" : "vp dev",
    "dev:frontend": "vp dev",
    build: "bun check --no-script -b && vp build",
    preview: "vp preview",
    lint: "vp lint",
    check: "bun check --no-script -b",
  };
  if (ctx.layers.has("api")) {
    scripts["dev:server"] = "bun run --watch server/index.server.ts";
    scripts["build:server"] = "bun build server/index.server.ts --target bun --outdir dist/server";
  }
  if (ctx.layers.has("db")) {
    scripts["db:generate"] = "drizzle-kit generate";
    scripts["db:studio"] = "drizzle-kit studio";
  }
  if (ctx.layers.has("wasm")) {
    scripts["wasm:check"] = "cargo check --manifest-path wasm/Cargo.toml";
  }
  pkg.scripts = scripts;
  if (ctx.layers.has("api")) {
    pkg.dependencies = {
      ...(pkg.dependencies as Record<string, string>),
      elysia: V.elysia,
      ...(ctx.layers.has("db") ? { "drizzle-orm": V.drizzle } : {}),
    };
  }
  pkg.workspaces = ["packages/*"];
  pkg.devDependencies = {
    ...(pkg.devDependencies as Record<string, string>),
    ...rootDevDeps(ctx),
  };
  return pkg;
}

function splitRootPackage(ctx: ProjectContext): Record<string, unknown> {
  const scripts: Record<string, string> = {
    lint: "vp lint",
    check: "bun check --no-script -b",
  };
  const hasApp = ctx.layers.has("web") || ctx.layers.has("api");
  if (hasApp) scripts.dev = "bun scripts/dev.script.ts";
  if (ctx.layers.has("web")) {
    scripts["dev:frontend"] = "bun run --cwd apps/web dev";
    scripts["build:web"] = "bun run --cwd apps/web build";
    scripts.preview = "bun run --cwd apps/web preview";
  }
  if (ctx.layers.has("api")) {
    scripts["dev:server"] = "bun run --cwd apps/server dev";
    scripts["build:server"] = "bun run --cwd apps/server build";
  }
  const buildSteps = ["bun check --no-script -b"];
  if (ctx.layers.has("web")) buildSteps.push("bun run build:web");
  if (ctx.layers.has("api")) buildSteps.push("bun run build:server");
  scripts.build = buildSteps.join(" && ");
  if (ctx.layers.has("db")) {
    scripts["db:generate"] = "drizzle-kit generate";
    scripts["db:studio"] = "drizzle-kit studio";
  }
  if (ctx.layers.has("wasm")) {
    scripts["wasm:check"] = "cargo check --manifest-path wasm/Cargo.toml";
  }
  return {
    name: `${ctx.slug}-workspace`,
    version: "0.0.0",
    private: true,
    type: "module",
    workspaces: ["apps/*", "packages/*"],
    scripts,
    catalog: CATALOG,
    overrides: { vite: "catalog:" },
    devDependencies: rootDevDeps(ctx),
    engines: { bun: ">=1.5.0" },
  };
}

function readme(ctx: ProjectContext): string {
  const lines = [
    `# ${ctx.name}`,
    "",
    ctx.description,
    "",
    "Generated with hp_docs 2.x for the HullPerse stack.",
    "",
    "## Commands",
    "",
    "- `bun install`",
    ...(ctx.layers.has("web") || ctx.layers.has("api") ? ["- `bun dev`"] : []),
    "- `bun run lint`",
    "- `bun run build`",
    "",
    "The build includes the TypeScript project check. Use `bun run check` for a standalone check when skipping the build.",
    "",
    "Project rules live in [AGENTS.md](AGENTS.md) and `.docs/`.",
    "",
  ];
  return lines.join("\n");
}

function rootTsconfigCompact(ctx: ProjectContext): string {
  const refs = [
    { path: "./tsconfig.app.json" },
    { path: "./tsconfig.node.json" },
  ];
  if (ctx.layers.has("api")) refs.push({ path: "./tsconfig.server.json" });
  if (ctx.layers.has("hp-utils")) refs.push({ path: "./tsconfig.packages.json" });
  return json({
    compilerOptions: {
      paths: {
        "@/*": ["./src/*"],
        "@server/*": ["./server/*.ts", "./server/*"],
      },
    },
    files: [],
    references: refs,
  });
}

function rootTsconfigSplit(ctx: ProjectContext): string {
  const references: { path: string }[] = [];
  if (ctx.layers.has("web")) references.push({ path: "./apps/web/tsconfig.json" });
  if (ctx.layers.has("api")) references.push({ path: "./apps/server/tsconfig.json" });
  if (ctx.sharedPackage) references.push({ path: "./packages/shared/tsconfig.json" });
  if (ctx.layers.has("hp-utils")) references.push({ path: "./packages/hp-utils/tsconfig.json" });
  references.push({ path: "./tsconfig.tools.json" });
  return json({ files: [], references });
}

function commonVars(ctx: ProjectContext): TemplateVars {
  return {
    PROJECT_NAME: ctx.name,
    PROJECT_SLUG: ctx.slug,
    PROJECT_DESCRIPTION: ctx.description,
    SLUG: ctx.slug,
    RECIPE: ctx.recipe,
    VERSION: ctx.version,
    web: ctx.layers.has("web"),
    api: ctx.layers.has("api"),
    db: ctx.layers.has("db"),
    wasm: ctx.layers.has("wasm"),
    hpUtils: ctx.layers.has("hp-utils"),
    recipeCompact: ctx.recipe === "compact",
    recipeSplit: ctx.recipe === "split",
  };
}

export function buildScaffoldFiles(ctx: ProjectContext): PlannedFile[] {
  const files: PlannedFile[] = [];
  const vars = commonVars(ctx);
  const add = (path: string, content: string) => files.push({ path, content });

  add(".gitignore", readTemplate("scaffold/common/gitignore", vars));
  add(".zed/settings.json", readTemplate("scaffold/common/zed/settings.json", vars));
  add("bunfig.toml", readTemplate("scaffold/common/bunfig.toml", vars));
  add("README.md", readme(ctx));

  // Web source and config
  if (ctx.layers.has("web")) {
    const prefix = ctx.recipe === "compact" ? "" : "apps/web/";
    const webVars: TemplateVars = {
      ...vars,
      HEALTH_IMPORT: ctx.sharedPackage ?? "@/lib/schemas/health.schema.ts",
    };
    add(`${prefix}index.html`, readTemplate("scaffold/web/index.html", webVars));
    add(`${prefix}src/main.tsx`, readTemplate("scaffold/web/src/main.tsx", webVars));
    add(`${prefix}src/App.tsx`, readTemplate("scaffold/web/src/App.tsx", webVars));
    add(`${prefix}src/index.css`, readTemplate("scaffold/web/src/index.css", webVars));
    add(`${prefix}src/routes/__root.ts`, readTemplate("scaffold/web/src/routes/__root.ts", webVars));
    add(`${prefix}src/routes/__router.ts`, readTemplate("scaffold/web/src/routes/__router.ts", webVars));
    add(
      `${prefix}src/routes/pages/home.route.tsx`,
      readTemplate("scaffold/web/src/routes/pages/home.route.tsx", webVars),
    );
    add(
      `${prefix}src/stores/query.store.ts`,
      readTemplate("scaffold/web/src/stores/query.store.ts", webVars),
    );

    if (ctx.recipe === "compact") {
      add("package.json", json(compactRootPackage(ctx)));
      add("vite.config.ts", readTemplate("scaffold/common/vite.compact.config.ts", webVars));
      add("tsconfig.json", rootTsconfigCompact(ctx));
      add("tsconfig.app.json", readTemplate("scaffold/common/tsconfig.app.json", webVars));
      add("tsconfig.node.json", readTemplate("scaffold/common/tsconfig.node.json", {
        ...webVars,
        NODE_EXTRA_INCLUDES: ctx.layers.has("db") ? ', "drizzle.config.ts"' : "",
      }));
      if (ctx.layers.has("api")) {
        add("tsconfig.server.json", readTemplate("scaffold/common/tsconfig.server.json", webVars));
        add("scripts/dev.script.ts", readTemplate("scaffold/common/dev.script.ts", {
          ...webVars,
          DEV_ENTRIES: json([
            { script: "dev:server", cwd: ".." },
            { script: "dev:frontend", cwd: ".." },
          ]).trim(),
        }));
      }
      if (ctx.layers.has("hp-utils")) {
        add("tsconfig.packages.json", json({
          extends: "./tsconfig.json",
          compilerOptions: {
            lib: ["ES2023", "DOM", "DOM.Iterable"],
            types: ["bun"],
            allowImportingTsExtensions: true,
            verbatimModuleSyntax: true,
            noEmit: true,
            strict: true,
            skipLibCheck: true,
          },
          include: ["packages/*/src"],
        }));
      }
      if (ctx.layers.has("api") && ctx.layers.has("web") && !ctx.sharedPackage) {
        add(
          "src/lib/schemas/health.schema.ts",
          readTemplate("scaffold/web/src/lib/schemas/health.schema.ts", webVars),
        );
        add("src/api/health.api.ts", readTemplate("scaffold/web/src/api/health.api.ts", webVars));
        add("src/hooks/health.hook.ts", readTemplate("scaffold/web/src/hooks/health.hook.ts", webVars));
      }
    } else {
      const appPrefix = "apps/web/";
      add(`${appPrefix}package.json`, json(webPackage(ctx)));
      add(`${appPrefix}vite.config.ts`, readTemplate("scaffold/common/vite.web.config.ts", webVars));
      add(`${appPrefix}tsconfig.json`, readTemplate("scaffold/common/tsconfig.split.app.json", webVars));
      if (ctx.layers.has("api")) {
        if (!ctx.sharedPackage) {
          add(
            `${appPrefix}src/lib/schemas/health.schema.ts`,
            readTemplate("scaffold/web/src/lib/schemas/health.schema.ts", webVars),
          );
        }
        add(`${appPrefix}src/api/health.api.ts`, readTemplate("scaffold/web/src/api/health.api.ts", webVars));
        add(`${appPrefix}src/hooks/health.hook.ts`, readTemplate("scaffold/web/src/hooks/health.hook.ts", webVars));
      }
    }
  }

  // Server source and config
  if (ctx.layers.has("api")) {
    const serverRoot = ctx.recipe === "compact" ? "server" : "apps/server/src";
    const configRoot = ctx.recipe === "compact" ? "server/config" : "apps/server/src/config";
    const healthImport = ctx.sharedPackage
      ? ctx.sharedPackage
      : ctx.recipe === "compact"
        ? "@/lib/schemas/health.schema.ts"
        : "./lib/schemas/health.schema.ts";
    const serverVars: TemplateVars = {
      ...vars,
      HEALTH_IMPORT: healthImport,
      SERVER_CONFIG_IMPORT: "./config/server.config.ts",
      DB_CONFIG_IMPORT: "../config/server.config.ts",
      DATABASE_PATH: ctx.recipe === "compact" ? "server/data/app.sqlite" : "data/app.sqlite",
    };
    add(
      `${serverRoot}/app.server.ts`,
      readTemplate(
        ctx.layers.has("db") ? "scaffold/server/app.db.server.ts" : "scaffold/server/app.server.ts",
        serverVars,
      ),
    );
    add(
      `${serverRoot}/index.server.ts`,
      readTemplate(
        ctx.layers.has("db") ? "scaffold/server/index.db.server.ts" : "scaffold/server/index.server.ts",
        serverVars,
      ),
    );
    add(`${configRoot}/server.config.ts`, readTemplate("scaffold/server/config/server.config.ts", serverVars));
    add(`${configRoot}/error.config.ts`, readTemplate("scaffold/server/config/error.config.ts", serverVars));
    if (ctx.recipe === "split" && !ctx.sharedPackage) {
      add(
        `${serverRoot}/lib/schemas/health.schema.ts`,
        readTemplate("scaffold/shared/src/health.schema.ts", serverVars),
      );
    }
    if (ctx.layers.has("db")) {
      add(`${serverRoot}/db/client.db.ts`, readTemplate("scaffold/server/db/client.db.ts", serverVars));
      add(`${serverRoot}/db/schema.db.ts`, readTemplate("scaffold/server/db/schema.db.ts", serverVars));
      add(
        "drizzle.config.ts",
        readTemplate(
          ctx.recipe === "compact"
            ? "scaffold/common/drizzle.compact.config.ts"
            : "scaffold/common/drizzle.split.config.ts",
          serverVars,
        ),
      );
    }
  }

  // Split root and workspace packages
  if (ctx.recipe === "split") {
    add("package.json", json(splitRootPackage(ctx)));
    add("vite.config.ts", readTemplate("scaffold/common/vite.split-root.config.ts", vars));
    add("tsconfig.json", rootTsconfigSplit(ctx));
    add("tsconfig.tools.json", readTemplate("scaffold/common/tsconfig.tools.json", {
      ...vars,
      TOOLS_EXTRA_INCLUDES: ctx.layers.has("db") ? ', "drizzle.config.ts"' : "",
    }));
    if (ctx.layers.has("web") || ctx.layers.has("api")) {
      const entries: { script: string; cwd: string }[] = [];
      if (ctx.layers.has("web")) entries.push({ script: "dev", cwd: "../apps/web" });
      if (ctx.layers.has("api")) entries.push({ script: "dev", cwd: "../apps/server" });
      add(
        "scripts/dev.script.ts",
        readTemplate("scaffold/common/dev.script.ts", {
          ...vars,
          DEV_ENTRIES: json(entries).trim(),
        }),
      );
    }
    if (ctx.layers.has("api")) {
      add("apps/server/package.json", json(serverPackage(ctx)));
      add("apps/server/tsconfig.json", readTemplate("scaffold/common/tsconfig.split.server.json", vars));
    }
    if (ctx.sharedPackage) {
      add("packages/shared/package.json", json(sharedPackage(ctx)));
      add("packages/shared/tsconfig.json", readTemplate("scaffold/common/tsconfig.package.json", vars));
      add("packages/shared/src/index.ts", readTemplate("scaffold/shared/src/index.ts", vars));
      add(
        "packages/shared/src/health.schema.ts",
        readTemplate("scaffold/shared/src/health.schema.ts", vars),
      );
    }
  } else if (!ctx.layers.has("web")) {
    throw new Error("The compact recipe requires the web layer");
  } else if (ctx.layers.has("api") && !ctx.sharedPackage) {
    // health wiring for the compact web layer is emitted in the web block above
  }

  // Local hp_utils package
  if (ctx.layers.has("hp-utils")) {
    const prefix = "packages/hp-utils";
    add(`${prefix}/package.json`, json(hpUtilsPackage()));
    add(`${prefix}/tsconfig.json`, readTemplate("scaffold/common/tsconfig.package.json", vars));
    add(`${prefix}/src/index.ts`, [
      'export * from "./attempt/attempt.ts";',
      'export * from "./signal.ts";',
      'export * from "./pacer.ts";',
      'export * from "./hotkeys.ts";',
      'export * from "./resize.ts";',
      "",
    ].join("\n"));
    add(
      `${prefix}/src/attempt/attempt.ts`,
      readTemplate("code/attempt/attempt.ts", vars),
    );
    add(`${prefix}/src/signal.ts`, readTemplate("code/signal-store/signal-store.ts", vars));
    add(`${prefix}/src/pacer.ts`, readTemplate("code/pacer/pacer.ts", vars));
    add(`${prefix}/src/hotkeys.ts`, readTemplate("code/hotkeys-core/hotkeys-core.ts", vars));
    add(`${prefix}/src/resize.ts`, readTemplate("code/resize/resize.ts", vars));
    add(`${prefix}/src/logger.ts`, readTemplate("code/logger/logger.ts", vars));
    add(`${prefix}/src/logger.config.ts`, readTemplate("code/logger/logger.config.ts", vars));
    add(`${prefix}/src/logger.types.ts`, readTemplate("code/logger/logger.types.ts", vars));
  }

  // Optional Rust workspace
  if (ctx.layers.has("wasm")) {
    add("wasm/Cargo.toml", readTemplate("scaffold/common/wasm-Cargo.toml", vars));
    add("wasm/core/Cargo.toml", readTemplate("scaffold/common/wasm-core-Cargo.toml", vars));
    add("wasm/core/src/lib.rs", readTemplate("scaffold/common/wasm-core-lib.rs", vars));
  }

  return files;
}
