# Development

## Architecture and ownership

hp_docs v2 is a Bun package with a CLI and static assets. Runtime code uses Bun and Node built-ins only.

| Location | Ownership |
| --- | --- |
| `cli/` | CLI entry, argument parsing, prompts, project detection, template rendering, planning and safe writes. |
| `templates/docs/` | Canonical Markdown templates for generated projects. |
| `templates/rules/` | Canonical HullPerse lint rules, project plugin and config template. |
| `templates/scaffold/` | Canonical source and config templates for compact and split layouts. |
| `templates/code/` | Utility starter modules copied into the generated local `hp_utils` package. |
| `skills/` | Canonical agent skill prompts that the CLI copies into projects. |
| `.agents/skills/` | Generated mirror for agents working in this repository. Never edit by hand. |
| `scripts/` | Skill mirror sync, verification helpers and repository checks. |
| `.github/workflows/` | CI: typecheck, skill checks, mirror freshness and smoke generation. |

### Layout model

- `create` builds a new project from the `compact` layout (root web app, `server/`, `packages/*`, `scripts/lint`) or the `split` layout (`apps/web`, `apps/server`, `packages/*`, `tooling/lint`).
- `init` adds docs, skills, rules and metadata to an existing HullPerse project without writing scaffold or editing source/config files.
- Docs and project metadata are generated from the same `ProjectContext`; no option list is duplicated in Markdown templates.
- Template conditionals use `{{#if name}}...{{else}}...{{/if}}` and token substitution uses uppercase `{{TOKEN}}` names. Never leave unknown conditions or tokens; the renderer throws on them.

### Dependency boundaries

- CLI runtime dependencies: none. Use Node built-ins and Bun APIs.
- Dev dependencies: `typescript` and `@types/bun` only for this repository.
- Generated project dependencies are declared in `cli/scaffold.ts` and copied from verified versions.
- Lint rules in `templates/rules/rules.config.ts` mirror the HullPerse preset; architecture-sensitive rules are enabled by recipe/layer flags, not hardcoded to Risovach paths.

## File naming and organization

- Keep CLI modules lowercase single-concept names in `cli/` (`run.ts`, `plan.ts`, `scaffold.ts`, `context.ts`, `render.ts`, `detect.ts`, `args.ts`, `prompts.ts`, `menu.ts`, `files.ts`, `rules.ts`, `docs.ts`, `write.ts`, `types.ts`, `index.ts`).
- Template files keep their destination names (for example `AGENTS.md`, `DEVELOPMENT.md`, `vite.compact.config.ts`) because the CLI maps them to target paths.
- Skills use `skills/<name>/SKILL.md` with YAML frontmatter. No template files inside skill directories.
- Application naming conventions generated for consumers are documented in `templates/docs/DEVELOPMENT.md` and must match the copied lint options.
- Avoid new abstractions unless they remove real duplication across generation paths.

## TypeScript and code style

- No explicit `any`. Use precise types and `unknown` narrowed immediately at CLI input and JSON boundaries.
- Avoid casts and non-null assertions; prefer annotations, `satisfies` and explicit validation. Type assertions are allowed only with a recorded reason.
- Keep command parsing and validation explicit. Unknown options and invalid option combinations fail with a short message.
- CLI functions should have one responsibility and flat control flow. Return early on invalid input.
- No comments that restate code. Brief JSDoc only for non-obvious contracts in generated utility templates where already present.
- All user-facing CLI output is English. Agent replies follow the user's language.
- No em or en dashes in docs, skill text or generated default copy.

## State and data flow

- Parsed CLI arguments flow through `CliOptions` into resolved options, then into one `ProjectContext`.
- `ProjectContext` is the single source for file targets, layers, recipe and template variables. `buildTemplateVars` derives documentation content; `buildScaffoldFiles`, `buildDocsFiles` and `buildRulesFiles` derive files.
- `buildPlan` collects all files, deduplicates paths, classifies conflicts and never writes. `applyPlan` is the only write path.
- Dry-run never calls `applyPlan`. Non-dry-run conflicts block all writes unless `--force` was explicitly passed. Create refuses non-empty directories without `--force`.
- `init` does not edit existing `package.json` or `vite.config.ts`; the report lists those manual wiring steps instead.
- Interactive prompts are only used when appropriate. Agent-friendly flows pass flags and `--yes`; `--json` returns a machine-readable report.
- Interactive menus are zero-dependency ANSI lists in `cli/menu.ts`: Up/Down moves, Space toggles multi-select layers, Enter confirms, Ctrl+C cancels with exit code 130 before any write. Non-TTY output renders only the final answer line so piped input and logs stay clean.
- `bun install` runs only with `--install` after a successful create.

## Lint and verification

- Generated projects own a copied lint preset under `scripts/lint` or `tooling/lint`. Vite Plus requires the lint block in the root `vite.config.ts`; the generated config wires it there.
- Layout-dependent custom rules (`types-directory`, `no-inline-http-error`, no browser runtime imports from server code) are parameterized by recipe and layers in `cli/rules.ts`.
- When `hp-utils` is not selected, `project/prefer-attempt` is disabled because no helper exists.
- `hp_docs` itself is checked with `bun run typecheck`, `bun run verify`, skill mirror checks and generated-fixture smoke runs. Lint configuration for this repository can adopt the same preset when desired; do not add a dependency for docs-only changes.
- Verification details and the current check list live in [TESTING](TESTING.md).

## Reviews and documentation

- Reviews are read-only unless fixes were requested. Findings use severity Blocker, High, Medium, Low, Gap, Optimization, Cleanup and cite file/symbol evidence. Artifacts go in `.docs/reviews/<scope>-<date>.md`.
- Durable decisions live in the domain files under `.docs/decisions/`. Update an existing decision in place when direction changes; mark superseded choices with a short reason.
- Keep the README and CHANGELOG current when commands, package layout or version behavior change.
- Do not describe removed v1 features (Scandinavian preset, multi-stack adaptation, mandatory testing contract, append-only journal) as current.
