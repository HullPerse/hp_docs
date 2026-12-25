# hp_docs agent contract

hp_docs v2 is the opinionated HullPerse documentation, lint and scaffolding package. It ships a Bun CLI, canonical templates, and 13 agent skills. It supports only the HullPerse stack.

## Read before work

- Read this file and the task-relevant sections of [DEVELOPMENT](.docs/DEVELOPMENT.md).
- Consult [DECISIONS](.docs/DECISIONS.md) and the relevant domain file under `.docs/decisions/`.
- Read [TESTING](.docs/TESTING.md) before verification and when considering tests.
- Read [SECURITY](.docs/SECURITY.md) before work touching file writes, generated code, dependencies or scripts.
- Inspect relevant source, templates, skills, scripts and installed dependency versions. Official API documentation and installed types ground uncertain library claims.
- Latest explicit user instruction takes precedence, followed by this contract, specialized rules and accepted decisions. Code shows current behavior. A material conflict requires clarification.

## Work and questions

- Audit before editing. Search for existing equivalents by concept and reuse them. Identify behavior, entry points, state ownership and affected boundaries. Scale the audit and plan to complexity.
- Ask necessary questions through the agent question tool. Mark justified choices `(recommended)` and explain the consequences briefly. Never ask for facts the repository or CLI already answers.
- Challenge a harmful or overcomplicated idea with concrete reasons and a simpler option. Prefer the smallest complete change, existing code, standard APIs and installed libraries.
- Keep scope focused. Re-read files before editing if another session may have changed them. Preserve unrelated work.
- Update docs when a durable contract, command or design changes. Ordinary fixes and verification logs belong in Git or the task report.

## Hard rules

- **hp_docs v2 is HullPerse-only.** Do not reintroduce universal multi-stack adaptation, design presets or the removed `scandinavian-design` skill.
- **Templates are canonical in `templates/`.** Skills contain prompts only; never copy template files back into `skills/`. The CLI reads `templates/` and copies `skills/` into generated projects. `.agents/skills/` is a generated mirror updated by `scripts/sync-skills.ts`.
- **The CLI owns questions and generation.** Skills call the CLI; do not duplicate option lists, template content or file layout in skills.
- **Do not modify Risovach** while working on hp_docs. It is a reference product, not part of this package.
- Follow the naming, typing and code-style rules in [DEVELOPMENT](.docs/DEVELOPMENT.md).
- Keep the CLI dependency-free at runtime. It uses Bun and Node built-ins only; generated project dependencies live in templates, not in the CLI package.
- Preserve safe file handling: dry-run must not write, conflicts block writes unless the user explicitly passes `--force`, and existing projects are never edited outside planned files.
- Do not add tests by default. Only server tests may be proposed and written with explicit approval; for this package prefer `bun run verify` smoke checks and real generated-fixture checks. See [TESTING](.docs/TESTING.md).
- Do not commit, stage, push or rewrite history without explicit instruction. The user commits personally.

## Verification

Run checks relevant to the change:

| Command | Purpose |
| --- | --- |
| `bun run hp-docs -- --help` | Check CLI entry point |
| `bun run typecheck` | TypeScript check for CLI and scripts |
| `bun run verify` | Structural smoke test of generation and init |
| `bun scripts/sync-skills.ts` | Refresh/verify `.agents/skills` mirror |
| generated fixture: `bun install && bun run lint && bun run build` | Prove generated compact/split templates still work |

Documentation-only changes need path, link, placeholder and scope checks, not a generated-project install.

## Reports and Git

- Reply in the user's language. Files and docs are English; UI copy follows the product language. Give the result first with concise facts and limitations.
- Comparisons and changes use a BEFORE/AFTER table with real values or observed facts. Unmeasured values are marked as such. Include actual commands and outcomes for checks run.
- Project skills live in `.agents/skills/`. Use `docs-onboard`, `review-audit`, `docs-refactor`, `security-audit`, `code-cleanup`, `deep-performance` and `deslop` when their scope matches. Test skills are subordinate to [TESTING](.docs/TESTING.md).
