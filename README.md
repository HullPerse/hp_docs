# hp_docs v2

Opinionated documentation, lint rules, project scaffolding and agent skills for the HullPerse stack. v2 is a breaking rewrite: it supports only HullPerse projects and replaces the universal v1 templates.

## What it gives a project

- Compact documentation transferred from the Risovach contract: `AGENTS.md`, `.docs/DEVELOPMENT.md`, `.docs/TESTING.md`, `.docs/SECURITY.md`, optional `DESIGN.md` and `PERFORMANCE.md`, and domain decisions in `.docs/DECISIONS.md` + `.docs/decisions/*.md`.
- A copied HullPerse lint preset: oxlint, TypeScript, React, Query, react-doctor, stylistic rules and the custom project plugin. Architecture-specific rules follow the selected layout and layers.
- Either the **compact** layout (root web app + `server/` + `packages/*` + `scripts/lint`) or the **split** layout (`apps/web`, `apps/server`, `packages/*`, `tooling/lint`).
- A minimal runnable starter with React, TanStack Router/Query, Tailwind, Elysia API, optional Drizzle/SQLite, optional Rust workspace and optional local `@hullperse/hp_utils` starter package.
- 13 agent skills installed into `.agents/skills/`: `hp-docs`, `docs-init`, `docs-onboard`, `hp-docs-update`, `docs-refactor`, `review-audit`, `security-audit`, `code-cleanup`, `deep-performance`, `deslop`, `project-documentation`, `test-architect`, `test-reviewer`.
- Testing policy: no new tests by default; server tests only with explicit approval.

`scandinavian-design` is intentionally not part of v2.

## Requirements

- Bun >= 1.5.0
- A HullPerse project if using `init` (Bun workspaces, Vite Plus and the stack layers detected by the CLI)

## CLI

```bash
# New project, compact layout
bunx @hullperse/hp-docs create my-app --recipe compact --layers web,api,db --yes

# New project, split layout with local utilities
bunx @hullperse/hp-docs create my-app --recipe split --layers web,api,hp-utils --yes

# Add docs, rules, lint and skills to an existing HullPerse project
bunx @hullperse/hp-docs init

# Inspect before writing
bunx @hullperse/hp-docs init --dry-run --json
```

From this repository the same CLI runs as `bun cli/index.ts ...`, or directly from GitHub before npm publication:

```bash
bunx github:HullPerse/hp_docs create my-app --recipe compact --layers web,api --yes
bunx github:HullPerse/hp_docs init --dry-run --json
```

Run `create` or `init` interactively in a terminal without flags (or add `--interactive` to combine menus with flags). Name and description are text prompts with Enter accepting the default; recipe, layers and design mode are selectable lists: Up/Down to move, Space to toggle layers, Enter to confirm, Ctrl+C to cancel.

Useful options:

| Option | Meaning |
| --- | --- |
| `--recipe compact\|split` | Repository layout. Compact requires `web`; split supports web-only, API-only and multi-package projects. |
| `--layers web,api,db,wasm,hp-utils` | Optional layers. `db` requires `api`. |
| `--name`, `--description` | Project facts rendered into docs and manifests. |
| `--design neutral\|existing` | Visual baseline for web projects. |
| `--performance` | Generate `PERFORMANCE.md` even without the `wasm` layer. |
| `--yes` | Accept defaults, no prompts. |
| `--interactive` | Ask even when flags are present. Recipe, layers and design use arrow-key menus: Up/Down move, Space toggles layers, Enter confirms, Ctrl+C cancels without writing. |
| `--dry-run` | Print planned files, conflicts and manual steps without writing. |
| `--json` | Machine-readable report for agents and scripts. |
| `--force` | Overwrite conflicting files. Never use without explicit approval. |
| `--install` | Run `bun install` after a successful `create`. |
| `--help` | Print all options and examples. |

Safety rules:

- `create` refuses a non-empty target without `--force`.
- `init` never edits source, manifests or Vite config. It writes docs, rules and skills and reports manual wiring steps.
- Existing files with different content are conflicts; any conflict blocks all writes unless `--force` is set or the run is a dry-run.
- Runtime dependencies: none. Bun and Node built-ins only.

## Agent flow

Install the skills once:

```bash
bunx skills add HullPerse/hp_docs --skill '*' -y
```

Open an agent in the project and ask it to set up hp_docs. The `docs-init` and `hp-docs` skills call the CLI, asking only for missing decisions through the agent question tool, then pass flags to the CLI. The CLI owns every template and option; skills do not duplicate them. Manual users can run the CLI interactively.

## Layouts

### Compact

Mirrors the pragmatic Risovach structure for a single web product:

```text
<project>/
  package.json          # root web app + workspaces packages/*
  src/                  # React app
  server/               # Elysia API + server config/db
  scripts/lint/         # copied HullPerse rules
  packages/hp-utils/    # optional local @hullperse/hp_utils starter
  wasm/                 # optional Rust workspace
  .docs/                # project contracts and domain decisions
  .agents/skills/       # installed agent skills
```

### Split

For multiple apps, strict boundaries or API-only projects:

```text
<project>/
  apps/web/             # React/Vite app
  apps/server/          # Bun/Elysia API
  packages/shared/      # shared schemas/contracts when web and api are both present
  packages/hp-utils/    # optional local @hullperse/hp_utils starter
  tooling/lint/         # copied HullPerse rules, wired from root vite.config.ts
  scripts/              # workspace dev orchestration
  wasm/                 # optional Rust workspace
  .docs/
  .agents/skills/
```

Vite Plus requires lint configuration in the root `vite.config.ts`; the split scaffold keeps `lint` there with overrides for apps and packages, while each app keeps its own Vite build config.

## Repository layout

```text
hp_docs/
  cli/                  # Bun CLI
  templates/
    docs/               # canonical Markdown contracts
    rules/              # HullPerse lint preset + project plugin
    scaffold/           # compact/split source and config templates
    code/               # utility starter modules
  skills/               # canonical agent skills (prompts only)
  .agents/skills/       # generated local mirror
  .docs/                # hp_docs own decisions and contracts
  scripts/              # sync-skills.ts, verify.ts, sync wrappers
```

Templates have one canonical home: `templates/`. Skills never embed template copies. Run `bun scripts/sync-skills.ts` after editing skills; `bun run verify` checks structural generation and init behavior.

## Verification

```bash
bun install
bun run typecheck
bun run verify
bun run hp-docs -- --help
```

For scaffold changes, also generate temporary compact and split fixtures and run `bun install`, `bun run lint`, `bun run build` and (when selected) `cargo test --manifest-path wasm/Cargo.toml` inside them.

## Versioning

- Current version: `2.0.0`.
- v1.10.0 remains available at the `v1.10.0` tag. There is no automatic v1 -> v2 migration; v1 projects keep their files.
- `hp-docs-update` updates v2 projects to newer v2 templates only.

## License

Unlicense.
