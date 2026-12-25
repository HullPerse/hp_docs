# Project decisions

## PROJ-001 - HullPerse-only v2

Status: Accepted. Updated: 2026-12-25.

Decision: hp_docs v2 is opinionated and supports only the HullPerse stack (Bun, TypeScript, Vite Plus, React, TanStack, Elysia, Drizzle/SQLite, optional Rust/WASM and local hp_utils). Other stacks are rejected by the CLI. Within the stack, layers are optional. The `scandinavian-design` skill and universal initialization questions are removed.

Rationale: maintain one coherent set of docs, rules and lint presets instead of generic templates nobody uses. Source: user direction for v2.

## PROJ-002 - Compact documentation model from Risovach

Status: Accepted. Updated: 2026-12-25.

Decision: Generated docs use the compact model: `AGENTS.md`, `.docs/DEVELOPMENT.md`, `TESTING.md`, `SECURITY.md`, optional `DESIGN.md` and `PERFORMANCE.md`, plus domain decisions. The v1 files `AGENT_PROMPT.md`, `CHECKLIST.md`, `REVIEWER.md`, `ROADMAP.md`, mandatory feature disposition and append-only journal are retired. Decisions live in `.docs/DECISIONS.md` and `.docs/decisions/*.md` with IDs and statuses, updated in place.

Rationale: remove duplicated instructions and mandatory reading overhead while keeping the proven engineering rules. Source: user direction to transfer the current documentation as templates without Risovach product details.

## PROJ-003 - Canonical templates and Bun CLI

Status: Accepted. Updated: 2026-12-25.

Decision: Canonical templates live only under `templates/`; skills contain prompts only and call the `@hullperse/hp-docs` Bun CLI. The CLI owns options, prompts, rendering, conflict checks and file writes. It supports `create` and `init`, compact and split layouts, `--dry-run`, `--json`, `--force` and `--install`. Runtime uses Bun/Node built-ins with no CLI dependencies. Rust CLI is rejected for now: no compute need, extra toolchain and release overhead.

Rationale: avoid template drift and repeated setup while keeping one codebase for manual and agent-driven use. Source: user direction for a full CLI and agent prompt flow.

## PROJ-004 - Lint as a copied local preset

Status: Accepted. Updated: 2026-12-25.

Decision: Generated projects own a copy of the HullPerse lint preset under `scripts/lint` (compact) or `tooling/lint` (split), wired through the root Vite Plus config. Rules are not published as a separate package. Architecture-dependent rules are parameterized by recipe and layers. The hp_utils utility templates stay as a local workspace package when selected.

Rationale: Vite Plus expects lint configuration at the workspace root with overrides, and projects should be able to adapt rules without waiting for a package release. Source: user direction and Vite Plus lint configuration docs.

## PROJ-005 - Testing policy

Status: Accepted. Updated: 2026-12-25.

Decision: Do not add tests by default in generated projects. Only server tests may be proposed and written with explicit user approval. hp_docs itself uses typecheck, structural smoke checks and real generated-fixture checks; new automated tests require explicit approval.

Rationale: keep verification proportionate and preserve the user's preference transferred from Risovach. Source: user direction.

## PROJ-006 - Clean v2 release

Status: Accepted. Updated: 2026-12-25.

Decision: Version 2.0.0 is a clean break without v1 migration. Existing v1 projects remain on the `v1.10.0` tag. `hp-docs-update` only updates v2 projects to newer v2 templates. Publishing and git commits are separate explicit actions.

Rationale: v2 changes the document model, CLI and skill set fundamentally; an automatic migration would produce mixed contracts. Source: user direction.
