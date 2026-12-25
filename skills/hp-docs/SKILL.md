---
name: hp-docs
version: 2.0.0
description: >
  Opinionated HullPerse documentation, lint and project scaffolding powered by the
  @hullperse/hp-docs CLI. Use when initializing docs in a HullPerse project, creating a
  new HullPerse project, asking the agent to set up docs/lint, or when the user says
  "поставь hp_docs", "настрой доки", "создай проект под HullPerse", "set up hp docs".
---

# HP Docs

hp_docs v2 is opinionated: it supports only the HullPerse stack and the compact documentation model transferred from Risovach. The CLI owns templates, questions, file generation and conflict handling. This skill tells the agent how to drive it.

## What the CLI owns

- `create` generates a new project from either the **compact** layout (root web app + `server/` + `packages/*`) or the **split** layout (`apps/web`, `apps/server`, `packages/*`).
- `init` adds docs, lint rules, skills and `hp-docs.meta.json` to an existing HullPerse project without touching source code or existing config files.
- Generated projects get `AGENTS.md`, `.docs/DEVELOPMENT.md`, `TESTING.md`, `SECURITY.md`, `DECISIONS.md` with domain files, optional `DESIGN.md` and `PERFORMANCE.md`, the copied HullPerse lint preset, optional local utility/Rust starter packages, and project skills under `.agents/skills/`.
- The CLI never adapts to other stacks. It refuses non-HullPerse projects.

## Agent flow

1. **Check state.**
   - Existing project with `AGENTS.md` and `.docs/`: already initialized. Use `docs-onboard`, do not reinitialize.
   - Existing HullPerse project without v2 docs: go to step 2 with `init`.
   - New project: go to step 2 with `create`.

2. **Inspect options without guessing.**
   - Run `bunx @hullperse/hp-docs --help` if the installed version is unknown.
   - For `init`, run `bunx @hullperse/hp-docs init --dry-run --json` first and read the detected recipe, layers, planned files and conflicts. Do not ask the user for facts detection already answers.
   - For `create`, ask only for missing decisions: project name, target directory, compact or split layout, layers (at least `web`; `api`, `db`, `wasm`, `hp-utils` as needed), optional description. Use the agent question tool with a justified `(recommended)`. Compact requires `web`; `db` requires `api`.

3. **Run the CLI.**
   - New project:
     ```bash
     bunx @hullperse/hp-docs create <dir> --name "<name>" --description "<text>" --recipe <compact|split> --layers <list> --yes --json
     ```
   - Existing project:
     ```bash
     bunx @hullperse/hp-docs init --name "<name>" --description "<text>" --recipe <compact|split> --layers <list> --yes --json
     ```
   - Add `--install` only when the user agrees to install dependencies. Never use `--force` without explicit approval; it overwrites conflicting files.
   - In this repository itself the same CLI runs as `bun cli/index.ts ...`.

4. **Handle conflicts and dry-runs.** If the CLI reports conflicts, stop and show them to the user before any overwrite. `--dry-run` never writes.

5. **Finish project-specific sections.** Static contracts are generated complete. Only sections that require real project knowledge need a short follow-up:
   - `.docs/SECURITY.md`: replace the starter boundary wording with actual entry points when they exist;
   - `.docs/DESIGN.md`: record the real visual language for an existing UI;
   - `.docs/PERFORMANCE.md`: add real measurement commands only when a benchmark or profiler exists.
   Do not rewrite static rules from scratch.

6. **Verify and report.**
   - For a new project: `bun install`, `bun run lint`, `bun check --no-script -b`, `bun run build`; report actual output.
   - For `init`: the root `vite.config.ts` and `package.json` may still need the manual lint wiring the CLI reports. Do not edit them silently.
   - Report what was written, conflicts, manual steps and exact verification outcomes. Do not commit unless explicitly asked.

## Rules

- HullPerse stack only. No generic multi-stack adaptation and no foreign stack presets.
- Documentation is English. Agent replies follow the user's language.
- New tests are not added by default. Only server tests may be proposed and written with explicit user approval; see the generated `.docs/TESTING.md`.
- Decisions live in `.docs/DECISIONS.md` plus `.docs/decisions/*.md`. Update existing topics in place instead of appending a calendar journal.
- Do not copy templates into a project by hand. Run the CLI.
- Project skills are installed by the CLI from the package `skills/` directory. `scandinavian-design` is intentionally not part of v2.

## Bundled skills

`hp-docs`, `deslop`, `docs-refactor`, `docs-onboard`, `docs-init`, `hp-docs-update`, `test-architect`, `test-reviewer`, `security-audit`, `project-documentation`, `review-audit`, `code-cleanup`, `deep-performance`.
