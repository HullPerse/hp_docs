import type { Layer, ProjectContext, Recipe } from "./types.ts";

export const VERSION = "2.0.0";

export function slugify(value: string): string {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "hp-project";
}

function ensureSentence(value: string): string {
  const trimmed = value.trim();
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

function table(headers: string[], rows: string[][]): string {
  const head = `| ${headers.join(" | ")} |`;
  const divider = `| ${headers.map(() => "---").join(" | ")} |`;
  return [head, divider, ...rows.map((row) => `| ${row.join(" | ")} |`)].join("\n");
}

function ownershipTable(ctx: ProjectContext): string {
  const rows: string[][] = [];
  if (ctx.recipe === "compact") {
    if (ctx.layers.has("web")) {
      rows.push(["`src/api/`", "Typed network clients and shared error normalization."]);
      rows.push(["`src/components/ui/`", "Reusable UI primitives."]);
      rows.push(["`src/components/shared/`", "Application components reused across routes."]);
      rows.push(["`src/routes/`", "Route declarations, guards and page components."]);
      rows.push(["`src/hooks/`", "React lifecycle, subscriptions and stateful coordination."]);
      rows.push(["`src/lib/`", "Utilities, domain logic, schemas, workers and rendering helpers."]);
      rows.push(["`src/config/`", "Constants, static data, config and UI copy tables."]);
      rows.push(["`src/types/`", "Named TypeScript declarations as `.d.ts` files."]);
      rows.push(["`src/stores/`", "Client and session state owned by the application."]);
    }
    if (ctx.layers.has("api")) {
      rows.push(["`server/`", "Server app, startup, plugins, services and database modules."]);
    }
    rows.push(["`scripts/`", "Dev, build and lint tooling."]);
    rows.push([`\`${ctx.lintDir}/\``, "Copied HullPerse lint rules and the local project plugin."]);
    if (ctx.layers.has("hp-utils")) {
      rows.push(["`packages/hp-utils/`", "Private workspace utilities exposed as `@hullperse/hp_utils`."]);
    }
    if (ctx.layers.has("wasm")) {
      rows.push(["`wasm/`", "Rust workspace for engine or protocol logic."]);
    }
  } else {
    if (ctx.layers.has("web")) {
      rows.push(["`apps/web/`", "React application, routes, hooks, components and UI state."]);
    }
    if (ctx.layers.has("api")) {
      rows.push(["`apps/server/`", "Elysia API, server config, services and database access."]);
    }
    if (ctx.sharedDir) {
      rows.push(["`packages/shared/`", `Shared runtime schemas and contracts published as \`${ctx.sharedPackage}\`.`]);
    }
    if (ctx.layers.has("hp-utils")) {
      rows.push(["`packages/hp-utils/`", "Private workspace utilities exposed as `@hullperse/hp_utils`."]);
    }
    rows.push(["`tooling/lint/`", "Copied HullPerse lint rules and the local project plugin."]);
    rows.push(["`scripts/`", "Workspace dev and build orchestration."]);
    if (ctx.layers.has("wasm")) {
      rows.push(["`wasm/`", "Rust workspace for engine or protocol logic."]);
    }
  }
  return table(["Location", "Ownership"], rows);
}

function directoryNotes(ctx: ProjectContext): string {
  if (ctx.recipe === "compact") {
    return [
      "- Keep route-only components under their route. Promote to shared only when the purpose is genuinely reusable across routes.",
      "- UI primitives belong in `components/ui`; feature-specific composition stays with its route or feature owner.",
      "- Put runtime schemas with the domain that owns them. Server code stays under `server/` and server-specific source directories; browser code must not import server runtime modules.",
      "- Static assets live in `public/`. Do not move code into a new top-level directory without a concrete ownership reason.",
    ].join("\n");
  }
  return [
    "- Apps compose features; reusable runtime contracts go to `packages/*`. Do not make one app import another app's runtime source.",
    "- Shared schemas and contracts used by both sides live in `packages/shared` when present. Keep server-only modules inside `apps/server`.",
    "- Keep app-specific components, hooks and configs with their owning app. Promote to a package only when a second real consumer exists.",
    "- Static assets live in the owning app's `public/`. Do not add a root-level source directory without a concrete ownership reason.",
  ].join("\n");
}

function stackSummary(ctx: ProjectContext): string {
  const parts: string[] = [];
  if (ctx.layers.has("web")) {
    parts.push(
      "- Frontend: React 19, TanStack Router and Query, Tailwind CSS, Vite Plus, Motion and Base UI when UI interactions need them.",
    );
  }
  if (ctx.layers.has("api")) {
    parts.push("- Backend: Bun, Elysia, Eden Treaty for typed clients, Zod at boundaries and Drizzle with `bun:sqlite` when persistence is needed.");
  }
  if (ctx.layers.has("db")) {
    parts.push("- Database: SQLite through Drizzle ORM. Schema and migrations are owned by the server workspace.");
  }
  if (ctx.layers.has("wasm")) {
    parts.push("- WASM: Rust workspace under `wasm/` with generated bindings kept separate from handwritten code.");
  }
  if (ctx.layers.has("hp-utils")) {
    parts.push("- Shared utilities: local `@hullperse/hp_utils` workspace package exposed as TypeScript source.");
  }
  parts.push("- Tooling: Bun workspaces, TypeScript strict project references, Vite Plus and the copied HullPerse oxlint preset.");
  return parts.join("\n");
}

function commandsTable(ctx: ProjectContext): string {
  const rows: string[][] = [];
  if (ctx.mode === "create") {
    if (ctx.layers.has("web") || ctx.layers.has("api")) {
      rows.push(["`bun dev`", "Start the selected development processes."]);
    }
    if (ctx.layers.has("web")) {
      rows.push(["`bun run dev:frontend`", "Frontend development server only."]);
      rows.push(["`bun run build`", "TypeScript project check and frontend production build."]);
    } else {
      rows.push(["`bun run build`", "TypeScript project check and build for selected workspaces."]);
    }
    if (ctx.layers.has("api")) {
      rows.push(["`bun run dev:server`", "API server with watch mode."]);
      rows.push(["`bun run build:server`", "Compiled Bun API output."]);
    }
  } else {
    rows.push(["Project scripts", "Use the scripts already declared in `package.json`; update this table when commands change."]);
  }
  rows.push(["`bun run lint`", "Vite Plus type-aware lint with HullPerse rules."]);
  rows.push(["`bun check --no-script -b`", "TypeScript project check."]);
  if (ctx.layers.has("db")) {
    rows.push(["`bun run db:generate`", "Generate Drizzle migrations from the schema."]);
    rows.push(["`bun run db:studio`", "Open Drizzle Studio."]);
  }
  if (ctx.layers.has("wasm")) {
    rows.push(["`cargo test --manifest-path wasm/Cargo.toml`", "Rust workspace tests."]);
    rows.push(["`cargo check --manifest-path wasm/Cargo.toml`", "Rust workspace type check."]);
  }
  return table(["Command", "Purpose"], rows);
}

function testingCommands(ctx: ProjectContext): string {
  if (ctx.mode === "init") {
    return "Use the verification commands already present in `package.json` and the layer configs. Record the exact command and scope in the task report.";
  }
  const rows: string[][] = [];
  rows.push(["Lint", "`bun run lint`"]);
  rows.push(["TypeScript only", "`bun run check` when skipping the build"]);
  const serverBuild = ctx.recipe === "compact" && ctx.layers.has("api") ? " and `bun run build:server`" : "";
  rows.push(["Build", "`bun run build`" + serverBuild + " (includes the TypeScript project check)"]);
  if (ctx.layers.has("web")) {
    rows.push(["Browser", "Use browser tools for changed UI and interaction paths at relevant sizes."]);
  }
  rows.push(["Server tests", "No TypeScript test suite or test gate is configured. Add server tests only after explicit approval."]);
  if (ctx.layers.has("wasm")) {
    rows.push(["Rust tests", "`cargo test --manifest-path wasm/Cargo.toml`"]);
    rows.push(["Rust static check", "`cargo check --manifest-path wasm/Cargo.toml` or scoped `cargo clippy`"]);
  }
  if (ctx.layers.has("db")) {
    rows.push(["Database", "Use isolated temporary databases for probes. Never touch a real user database."]);
  }
  return table(["Check", "Command or evidence"], rows);
}

function lintRulesTable(ctx: ProjectContext): string {
  const source = ctx.recipe === "compact" ? "`src/**`" : "`apps/*/src/**`";
  const rows: string[][] = [
    ["`typescript/no-explicit-any`", "Use precise types; narrow external `unknown` at the boundary."],
    ["`project/prefer-attempt`", "Use workspace attempt helpers for caught failures."],
    ["`project/no-const-assertion`, `typescript/consistent-type-assertions`", "Use annotations or `satisfies` instead of casts."],
    ["`project/explicit-react-hook-types`", "Provide explicit types for typed React hooks."],
    ["`project/types-directory`", "Keep named declarations in the shared types directory, not beside components."],
    ["`project/no-comments`", "JSDoc only in lib and config; no ordinary source comments."],
    ["`project/no-smart-punctuation`", "Straight punctuation in source copy; preserve literal data where required."],
    ["`eslint/id-length`", "Identifiers at most 21 characters; property keys, packages and config are exempt."],
    ["`project/condition-complexity`", "Extract long, multiline or complex conditions into named constants."],
    ["`project/inline-control-complexity`", "Wrap long or complex inline control bodies in braces."],
    ["`react/no-multi-comp`, `eslint/no-nested-ternary`", "One component per file and readable conditionals."],
    ["Query and React Doctor rules", "Stable keys and dependencies, correct hooks and cleanup, accessibility and safe DOM behavior."],
  ];
  if (ctx.layers.has("web") && ctx.layers.has("api")) {
    rows.push(["Restricted imports", "Browser source may import server packages only as types. Runtime server imports are rejected."]);
  }
  if (ctx.layers.has("api")) {
    rows.push(["`project/no-inline-http-error`", "Use a centralized error body for HTTP errors."]);
  }
  return `| Enforcement in ${source} | Expected code |\n| --- | --- |\n${rows
    .map(([rule, expected]) => `| ${rule} | ${expected} |`)
    .join("\n")}`;
}

function securityBoundaries(ctx: ProjectContext): { summary: string; table: string } {
  const rows: string[][] = [];
  if (ctx.layers.has("api")) {
    rows.push(["HTTP API", "Elysia routes and plugins under the server workspace. Validate untrusted request data and enforce auth server-side."]);
  }
  if (ctx.layers.has("web")) {
    rows.push([
      "Browser",
      ctx.layers.has("api")
        ? "Same-origin requests through typed API clients. Browser guards and cached identity are not authorization."
        : "Client-only state and external URLs. Treat stored values and URL input as untrusted.",
    ]);
  }
  if (ctx.layers.has("db")) {
    rows.push(["Persistence", "SQLite through Drizzle. Use parameterized queries, transactions where needed and isolated verification databases."]);
  }
  if (ctx.layers.has("wasm")) {
    rows.push(["WASM boundary", "Rust owns parsing and engine logic. Treat user-provided bytes as untrusted input and validate at the boundary."]);
  }
  if (ctx.layers.has("hp-utils")) {
    rows.push(["Local utility package", "Shared helpers must not introduce undeclared network, process or filesystem capabilities."]);
  }
  rows.push(["Configuration and logs", "Environment files and local data are ignored. Never log secrets, tokens, cookies or private payloads."]);

  let summary: string;
  if (ctx.layers.has("api") || ctx.layers.has("web")) {
    summary =
      "This project uses the networked web profile of the HullPerse stack. HTTP input and browser state are untrusted regardless of shared types and client-side guards.";
  } else {
    summary = "This project has no running web surface by default. Its security boundary is limited to local code, filesystem and process capabilities introduced later.";
  }
  return { summary, table: table(["Boundary", "Ownership and rule"], rows) };
}

function performanceScope(ctx: ProjectContext): string {
  const scopes: string[] = [];
  if (ctx.layers.has("web")) scopes.push("frontend interaction, rendering, query cache and large-list paths");
  if (ctx.layers.has("api") || ctx.layers.has("db")) scopes.push("server request handling, serialization, database access and background jobs");
  if (ctx.layers.has("wasm")) scopes.push("Rust core paths, WASM transfer and worker boundaries");
  if (ctx.layers.has("hp-utils")) scopes.push("scheduling, subscriptions and shared utility hot paths");
  return `This contract applies to measured or plausibly hot paths: ${scopes.join("; ")}. Read it before changing those paths; tiny one-off operations do not need benchmark ceremony.`;
}

function performanceCacheNotes(ctx: ProjectContext): string {
  const notes: string[] = [];
  if (ctx.layers.has("web")) {
    notes.push("- TanStack Query owns remote data. Reuse query keys for reads, invalidation and refresh. Do not copy cached query data into client stores.");
    notes.push("- Client or session state uses signals or a small owned store. A cached user snapshot is never authorization.");
    notes.push("- For optimistic mutations, cancel competing fetches, snapshot affected entries, apply the expected change, roll back on rejection and reconcile with the authoritative response.");
    notes.push("- Scope reconnect invalidations to affected domains and cancel obsolete request work.");
  }
  if (ctx.layers.has("api") || ctx.layers.has("db")) {
    notes.push("- Bound server caches, queues and retry loops. Every listener, timer and subscription needs an owner and release path.");
  }
  if (ctx.layers.has("wasm")) {
    notes.push("- Keep worker queues ordered, own pending requests and dispose workers, listeners, image resources and native memory. Validate replies at the request boundary.");
  }
  return notes.length > 0 ? notes.join("\n") : "- No shared cache or worker boundary is scaffolded yet. Add one only with a demonstrated workload and an explicit lifecycle.";
}

function performanceCommands(ctx: ProjectContext): string {
  const rows: string[][] = [];
  if (ctx.layers.has("web")) rows.push(["Frontend build", "`bun run build` (compilation and bundle output, not a benchmark)"]);
  if (ctx.layers.has("wasm")) {
    rows.push(["Rust tests", "`cargo test --manifest-path wasm/Cargo.toml`"]);
    rows.push(["Rust check", "`cargo check --manifest-path wasm/Cargo.toml`"]);
  }
  rows.push(["Benchmarks", "No benchmark harness is scaffolded. Record the exact command and artifact path here when one is added."]);
  return table(["Purpose", "Command"], rows);
}

function designDirection(ctx: ProjectContext): string {
  if (ctx.design === "existing") {
    return "Preserve the existing visual language. The real application, stylesheet, UI primitives, shared components and config are the primary reference. Record observed tokens and component patterns here before making intentional visual changes. Do not redesign screens independently.";
  }
  return "The starter uses a neutral, readable visual baseline defined by the theme variables in the web stylesheet. Keep the system simple and coherent: clear typography, generous spacing, restrained color and obvious interactive states. Record the chosen palette and typography here as UI work establishes them.";
}

function stateFlow(ctx: ProjectContext): string {
  const notes: string[] = [];
  if (ctx.layers.has("web")) {
    notes.push("- TanStack Query owns remote server data. Keep query options and keys with the domain that owns them. Components render explicit loading and error states; background refresh is tracked separately from initial loading.");
    notes.push("- Client, session and UI state belongs in signals or a small owned store. Do not duplicate server query data there. URL state is appropriate for shareable filters.");
    notes.push("- Route loaders and guards own route preconditions. Hooks coordinate subscriptions, request lifecycles and view state. Avoid fetching inside presentational components when a hook or query owns it.");
    notes.push("- Prefer optimistic TanStack Query mutations for predictable, reversible actions. Cancel competing fetches, snapshot affected entries, roll back on rejection and reconcile with the authoritative server response.");
  }
  if (ctx.layers.has("api")) {
    notes.push("- Server plugins validate and authenticate requests, delegate domain work to services and use parameterized database access. Expected error bodies come from a central error config with stable machine-readable codes.");
    notes.push("- Frontend runtime must not import server implementation modules. Type-only imports are allowed. Browser guards never replace server authorization.");
  }
  if (ctx.sharedPackage) {
    notes.push("- Shared runtime schemas live in `packages/shared` and are imported by both sides. Keep contracts free of browser or server implementation imports.");
  }
  if (ctx.layers.has("db")) {
    notes.push("- Drizzle schema migrations own persistence changes. Keep schema changes consistent with existing data and verify on isolated databases.");
  }
  if (ctx.layers.has("wasm")) {
    notes.push("- Keep heavy or engine work behind a worker boundary. Rust owns engine semantics, TypeScript owns transport and UI, and generated bindings are never edited by hand. Validate reply envelopes and preserve command ordering and cancellation.");
  }
  if (ctx.layers.has("hp-utils")) {
    notes.push("- Use `@hullperse/hp_utils/attempt` for fallible async and sync work, and prefer existing workspace helpers for scheduling, signals, hotkeys and resize behavior when their contract fits.");
  }
  if (notes.length === 0) notes.push("- No application data flow is scaffolded yet. Record ownership here when the first feature is added.");
  return notes.join("\n");
}

function decisionsInitial(ctx: ProjectContext): string {
  const layers = [...ctx.layers].join(", ") || "none";
  const date = new Date().toISOString().slice(0, 10);
  const stackDecision =
    ctx.mode === "create"
      ? `Use the HullPerse stack with the ${ctx.recipe} layout and layers: ${layers}.`
      : `Adopt hp_docs v2 documentation and project skills for the existing HullPerse project (${ctx.recipe} layout, detected layers: ${layers}).`;
  return [
    "## PROJ-001 - Project stack",
    "",
    `Status: Accepted. Updated: ${date}.`,
    "",
    `Decision: ${stackDecision}`,
    "",
    "Rationale: keep project structure, tooling and agent contracts aligned with the HullPerse baseline.",
    "",
    `Source: hp_docs ${ctx.version} initialization.`,
    "",
    "## PROJ-002 - Testing policy",
    "",
    `Status: Accepted. Updated: ${date}.`,
    "",
    "Decision: Do not add tests by default. Only server tests may be proposed and written with explicit user approval for a concrete regression. Verification uses scoped existing checks and observable behavior.",
    "",
    "Rationale: keep verification proportionate to a small product codebase and avoid maintaining generated tests without a concrete risk.",
    "",
    `Source: hp_docs ${ctx.version} initialization.`,
  ].join("\n");
}

export function createProjectContext(input: {
  mode: "create" | "init";
  name: string;
  description: string;
  recipe: Recipe;
  layers: Iterable<Layer>;
  design: "neutral" | "existing";
  performance: boolean;
  version: string;
}): ProjectContext {
  const layers = new Set<Layer>(input.layers);
  const slug = slugify(input.name);
  const sharedPackage = input.recipe === "split" && layers.has("web") && layers.has("api") ? `@${slug}/shared` : null;
  const ctx: ProjectContext = {
    mode: input.mode,
    name: input.name,
    slug,
    description: ensureSentence(input.description),
    recipe: input.recipe,
    layers,
    design: input.design,
    performance: input.performance || layers.has("wasm"),
    version: input.version,
    lintDir: input.recipe === "compact" ? "scripts/lint" : "tooling/lint",
    sharedPackage,
    sharedDir: sharedPackage ? "packages/shared" : null,
  };
  return ctx;
}

export function buildTemplateVars(ctx: ProjectContext): Record<string, string | boolean> {
  const security = securityBoundaries(ctx);
  return {
    PROJECT_NAME: ctx.name,
    PROJECT_SLUG: ctx.slug,
    PROJECT_DESCRIPTION: ctx.description,
    RECIPE: ctx.recipe,
    VERSION: ctx.version,
    STACK_SUMMARY: stackSummary(ctx),
    OWNERSHIP_TABLE: ownershipTable(ctx),
    DIRECTORY_NOTES: directoryNotes(ctx),
    COMMANDS_TABLE: commandsTable(ctx),
    TESTING_COMMANDS: testingCommands(ctx),
    LINT_RULES_TABLE: lintRulesTable(ctx),
    LINT_DIR: ctx.lintDir,
    STATE_FLOW: stateFlow(ctx),
    SECURITY_PROFILE_SUMMARY: security.summary,
    SECURITY_BOUNDARIES_TABLE: security.table,
    PERFORMANCE_SCOPE: performanceScope(ctx),
    PERFORMANCE_CACHE_NOTES: performanceCacheNotes(ctx),
    PERFORMANCE_COMMANDS: performanceCommands(ctx),
    DESIGN_DIRECTION: designDirection(ctx),
    DECISIONS_INITIAL: decisionsInitial(ctx),
    DECISIONS_INDEX_TABLE: table(
      ["Domain", "File", "Topics"],
      [["Project", "[project](decisions/project.md)", "Stack, layout, agent workflow, testing, Git"]],
    ),
    web: ctx.layers.has("web"),
    api: ctx.layers.has("api"),
    db: ctx.layers.has("db"),
    wasm: ctx.layers.has("wasm"),
    hpUtils: ctx.layers.has("hp-utils"),
    recipeCompact: ctx.recipe === "compact",
    recipeSplit: ctx.recipe === "split",
    hasPerformance: ctx.performance,
    modeCreate: ctx.mode === "create",
    modeInit: ctx.mode === "init",
    designNeutral: ctx.design === "neutral",
    designExisting: ctx.design === "existing",
  };
}
