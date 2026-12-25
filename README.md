# hp_docs v2

Documentation, lint preset, project scaffolding and agent skills for the HullPerse stack. Requires Bun >= 1.5.0.

## Commands

From GitHub (works now, no npm publish needed):

```bash
bunx github:HullPerse/hp_docs#main create my-app
bunx github:HullPerse/hp_docs#main init
bunx github:HullPerse/hp_docs#main init --dry-run --json
```

After npm publish:

```bash
bunx @hullperse/hp-docs create my-app
bunx @hullperse/hp-docs init
```

From a local clone:

```bash
bun cli/index.ts create my-app
bun cli/index.ts init
```

Interactive menus: Up/Down move, Space toggles layers, Enter confirms, Ctrl+C cancels. Non-interactive flags:

```bash
bunx github:HullPerse/hp_docs#main create my-app --name "My App" --recipe compact --layers web,api,db,hp-utils --yes --install
bunx github:HullPerse/hp_docs#main create my-app --recipe split --layers web,api,hp-utils,wasm --yes
```

Options: `--recipe compact|split`, `--layers web,api,db,wasm,hp-utils`, `--name`, `--description`, `--design neutral|existing`, `--performance`, `--interactive`, `--yes`, `--dry-run`, `--json`, `--force`, `--install`, `--help`.

Rules: `compact` requires `web`; `db` requires `api`. `init` adds only docs, lint and skills and does not edit source or configs. Existing files with different content block writes unless `--force` is passed.

For a v1 project, treat v2 as a manual documentation migration. Check stack compatibility with `init --dry-run --json`, then use a matching temporary scaffold as a reference. Carry over project decisions, real verification commands and runtime boundaries. Resolve file conflicts individually before editing the project.

## Skills

```bash
bunx skills add HullPerse/hp_docs --skill '*' -y
```

Installs 13 skills into `.agents/skills/`: `hp-docs`, `docs-init`, `docs-onboard`, `hp-docs-update`, `docs-refactor`, `review-audit`, `security-audit`, `code-cleanup`, `deep-performance`, `deslop`, `project-documentation`, `test-architect`, `test-reviewer`.

## Generated project

`create` produces either the compact layout (root web app + `server/` + `packages/*` + `scripts/lint`) or the split layout (`apps/web`, `apps/server`, `packages/*`, `tooling/lint`), plus `AGENTS.md`, `.docs/` contracts and decisions, and `.agents/skills/`.

```bash
bun install
bun dev
bun run lint
bun run build
```

The build includes the TypeScript project check. Use `bun run check` for a standalone check when skipping the build.

No new tests by default; server tests only with explicit approval.

## Develop hp_docs

```bash
bun install
bun run typecheck
bun run verify
bun scripts/sync-skills.ts
```

Templates live in `templates/`, skills in `skills/`, `.agents/skills/` is a generated mirror. v1 stays at tag `v1.10.0`; there is no v1 -> v2 migration.

License: Unlicense.
