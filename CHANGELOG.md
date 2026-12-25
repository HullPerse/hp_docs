# Changelog

All notable changes to the documentation template and skills. Keep a Changelog format; semantic versioning: major - breaking contract changes, minor - new rules/files/skills, patch - wording and fixes.

## [2.0.0] - 2026-12-25

### Breaking

- hp_docs v2 is opinionated and HullPerse-only. Universal multi-stack templates, initialization questions and the `scandinavian-design` skill are removed.
- Documentation moves to the compact Risovach model: `AGENTS.md`, `.docs/DEVELOPMENT.md`, `TESTING.md`, `SECURITY.md`, optional `DESIGN.md` and `PERFORMANCE.md`, plus domain decisions. `AGENT_PROMPT.md`, `CHECKLIST.md`, `REVIEWER.md`, `ROADMAP.md`, mandatory disposition gate and append-only journal are retired.
- Testing policy defaults to no new tests; only server tests may be written with explicit approval.
- v1 projects are not migrated automatically and remain on the `v1.10.0` tag.

### Added

- Bun CLI package `@hullperse/hp-docs` with `create` and `init`, compact and split layouts, optional web/API/database/WASM/hp-utils layers, interactive and flag-driven flows, `--dry-run`, `--json`, `--force`, `--install`.
- Interactive arrow-key menus for recipe, layers and design mode: Space toggles layers with validation in place, Enter confirms and Ctrl+C cancels without writing.
- Canonical template tree under `templates/`; skills contain prompts only and invoke the CLI.
- Copied HullPerse lint preset in `templates/rules/` (oxlint, react-doctor, query, shadcn, stylistic and custom project plugin) with layout-aware options.
- Generated minimal runnable starters: React + TanStack Router/Query + Tailwind, Elysia API, optional Drizzle/SQLite schema, optional Rust workspace, optional local `@hullperse/hp_utils` starter package.
- `.zed/settings.json` editor setup with Oxlint and Oxfmt for generated projects.
- Verification scripts: `scripts/sync-skills.ts`, `scripts/verify.ts`; CI runs typecheck, skill checks, mirror freshness and smoke generation.

### Removed

- Bundled template copies inside `skills/hp-docs`.
- `scandinavian-design` skill and v1 design presets.
- Generic Python/Go/non-HullPerse adaptation and v1 update/migration flow.

## [1.10.0] - 2026-10-20

### Added

- DEVELOPMENT.md "TypeScript type usage": derive instead of duplicating shapes, discriminated unions with exhaustive switches, `Record` as the default for finite key maps with derived keys, `as const` plus `satisfies` tables, brands only at boundaries, interface/type/enum defaults, consumer gate with type-test pins, and limits on type-level programming
- `review-audit` "Type usage checklist" plus a use / needs-consumer / rejected triage list
- Feature file `.docs/features/typescript-type-usage.md`

### Changed

- AGENT_PROMPT type rule points at the type-usage contract; CHECKLIST gains a verification item; TESTING records type tests and typecheck as their evidence
- `hp-docs` skill type descriptions include type usage in the contract and in deep analysis

## [1.9.0] - 2026-10-20

### Added

- AGENT_PROMPT section 7 "Resource lifecycle and retention": owner and release path, growth policy for collections, cancellation for detached async work, "presence is not a defect", proportionate trigger, evidence requirement
- AGENT_PROMPT section 2 "Read by section, not by file": heading index first, targeted sections, DECISIONS.md as a tail read plus a topic search, whole files only when they are the deliverable
- AGENT_PROMPT section 3 "Scripted analysis instead of corpus reading": repo-wide questions answered by one search or script that prints counts and paths, with the query kept as evidence
- AGENT_PROMPT section 9 "Long findings go to a file": finding sets over about 40 lines land in `.docs/reviews/<scope>-<date>.md`, the chat reports verdict, top findings, and path
- PERFORMANCE.md section 9 "Retention and long-run": at least 20 repeated cycles against a warm baseline, per-stack retention tooling, what is not evidence, retention path required for every leak claim (sections 8 to 9)
- `review-audit` axis and "Resource lifecycle checklist" (listeners, timers, observers, async, caches, buffers, native resources, React, Rust and desktop, shutdown)
- `deep-performance` mode `retention` plus retention tooling in the stack adapters
- REVIEWER.md step 6 lifecycle check; TESTING.md section 10 repeated-cycle case; three CHECKLIST items; root AGENTS.md key rule
- Feature files `.docs/features/docs-retrieval.md` and `.docs/features/resource-lifecycle.md`

### Changed

- `docs-onboard` reads section-first instead of demanding a full read of every document; sections outside the task scope are named as not yet read
- `review-audit`, `docs-refactor`, `security-audit`, and `code-cleanup` collect with scripted sweeps and report tables instead of file dumps
- Root AGENTS.md key rules and CHECKLIST gain the reading, scripted-analysis, and review-artifact rules
- `hp-docs` deep-analysis performance line no longer mixes leaks with memoization; it points at the lifecycle checklist
- README References records context-mode as ideas only (ELv2, no code reuse)

## [1.8.0] - 2026-10-15

### Added

- DESIGN.md Preset "Windows 95" (fourth preset): portable beveled-chrome recipe distilled from iluhaAnime (bevel vocabulary, face/field token contract, progress/titlebar/tabs/menu patterns, motion and focus); DESIGN.md grows 7 to 8 top-level sections
- Optional `.docs/PERFORMANCE.md` template: bench commands and profiles, mandatory budget/checksum/minDelta gates, what-to-bench plus N/A domains, evidence standard, bench-first rejections, fix hierarchy, scale table, journal rule
- Skill `deep-performance`: profiler, arch-audit, bench-engineer, algo-opt, and verify modes with confirmed/probable/theoretical finding classes; methods paraphrased with no dependency; read-only until the user approves a fix package
- Code templates `pacer/`, `signal-store/`, `hotkeys-core/`, `resize/` plus a `code/README.md` take/skip table; offered through a new first-run Question 8 multiselect separate from backend logging
- Feature file `.docs/features/win95-performance-batch.md` carrying the batch disposition

### Changed

- Initialization questions seven to eight (Question 8: optional utility templates); skill set thirteen to fourteen; README, docs-init, first-run, and the hp-docs skill updated; flat `skills/` layout kept
- `hp-docs-update` scope boundary and the update prompt cover PERFORMANCE.md when the project has it; `hp-docs.meta.json` records the design preset including windows-95, selected utility templates, and the PERFORMANCE.md entry

## [1.7.0] - 2026-10-04

### Added

- Skill `code-cleanup`: behavior-preserving mechanical cleanup (dead code, unused exports and dependencies, semantic duplicates, backward-compat cruft, leftover comments/logs/stubs); first case converts `try/catch/finally` to the bundled Result helpers with a per-site conversion table and typecheck-plus-tests proof of unchanged behavior
- Bundled code templates: `templates/code/logger/` (minimal zero-dependency Bun console logger) and `templates/code/attempt/` (`toError`, `attempt`, `attemptSync`, `withFallback`)
- DEVELOPMENT.md "Error handling (Result helpers)" subsection with the per-site conversion table; the "No bare catch" rule now points at the bundled `attempt` helpers
- Anti-slop code rules extended after auditing six clean-code sources (clean-code-javascript, clean-code-typescript, domain-driven-hexagon, modular-monolith-with-ddd, react-philosophies, a pasted principles text): naming and signature rules, commented-out and journal/positional comment removal, TODO routing to DECISIONS.md, the throw-vs-Result boundary for guards, the duplication caveat (merge lookalike code only when one abstraction fits), and error reporting via the logger

### Changed

- Initialization Question 6 (backend logging): the `hp_logger` package option is replaced by the bundled `logger` template `(recommended)` for small Bun servers; ecosystem package and none remain
- DEVELOPMENT.md observability rule: the bundled `logger` template is a permitted base for small Bun servers; level text, context objects, and redaction are the growth path, not a precondition
- Skill set twelve to thirteen (`code-cleanup` added); README, docs-init, first-run, and the hp-docs skill updated; flat `skills/` layout kept

### Fixed

- first-run.md skill list was missing `review-audit` (now lists all thirteen)
- README missing blank line before the "References" heading

### Removed

- `hp_logger` reference from Question 6 and the hp-docs skill question list

## [1.6.0] - 2026-09-29

### Added

- Skill `review-audit`: read-only general audit of a selected scope against all project rules (compliance table, ponytail over-engineering lens, duplication by concept, security/test spot-checks); per-package disposition, no fixes, no file writes
- AGENT_PROMPT: interview-me exit for Grill mode, constraint bar, doubt pass, source grounding (all paraphrased borrows, no dependency); compact-result rule in section 11 mirrored in the root AGENTS.md terse bullet
- DESIGN.md: resilient-text rules plus pre-delivery checklist, AI-slop detector checklist with the Inter exception, product-truth vs visual-direction split, review vocabulary (audit/critique/polish/distill/harden/onboard/animate/typeset/layout/colorize)
- project-documentation: optional diagram mode (archify contract without the renderer; output never in `.docs/`)
- docs-refactor: over-engineering row in the compliance table plus a pointer to `review-audit` for read-only runs

### Changed

- Skill set eleven to twelve (`review-audit` added); README, docs-init, and hp-docs skill updated; flat `skills/` layout kept per the 5.7 note
- README references record borrowed upstreams (superpowers, agent-skills, ponytail, ui-ux-pro-max, impeccable, archify) and rejected-for-vendoring ones (graphify, understand-anything, awesome-claude-skills, caveman runtime)
- README: new "Update .docs in an Existing Project" section with a copy-paste prompt that migrates already-generated docs via the hp-docs-update skill (dry-run ADD/KEEP/CONFLICT plan, approval before writes, conflict questions)

## [1.5.0] - 2026-09-05

### Added

- `.docs/TESTING.md` template with behavior-first test design, full testing-axis review, regression-first workflow, and staged existing-suite migration
- Skills `test-architect` and `test-reviewer`; specialist testing capabilities remain modes of the architect skill
- `.docs/SECURITY.md` template: security profile, trust boundaries and capability budget, full audit-axis review, static evidence protocol, exfiltration proof for published packages, npm-package/logger profile, threat model, and three review passes
- Skill `security-audit`: one skill covering the whole security surface as modes, with the exfiltration-proof protocol for published npm packages and loggers
- Initialization Question 7: security profile (published package / backend / internal tool / minimal) setting SECURITY.md depth
- Skill `project-documentation`: generates product documentation from project knowledge (.docs, public API, tests, benchmark artifacts), validates examples compile and links resolve, reports readiness percentage with named gaps
- Optional root template `DOCUMENTATION_SPEC.md`: provenance rule plus required sections for feature pages, API entries, benchmark records, and executable examples
- Skill `hp-docs-update`: update-only migration of template-generated `.docs/` files to a newer hp_docs template, driven by `.docs/hp-docs.meta.json` with a dry-run ADD/KEEP/CONFLICT plan and approval; DECISIONS.md entries, features/, reviews/, README, and code are never touched
- Template `.docs/hp-docs.meta.json`: written at first-run with package version, template revision, language, design preset, and generated file list
- Terse chat answer style (caveman adapted) in AGENT_PROMPT section 11: answer first, no openers/closers/filler, required report structure kept for tasks
- Duplication rule from slopo as a pure documentation principle in AGENT_PROMPT/DEVELOPMENT/CHECKLIST: search the project by concept before writing new logic, reuse or record why not, report semantic duplicates in touched code
- deslop skill extended: three rule tiers (hard gate / purpose gate / quality lock), During and After modes, Delivery Gate evidence report, code-comment audit mode, provenance checks
- UX and WCAG number classification in DESIGN.md: normative WCAG values, heuristic UX values, reference-only frame timings and the dated Jeff Dean latency table
- Naming and ownership rules: directory = domain, basename = one concept (camelCase, no hyphens), suffix = role; local code stays local until a second consumer; module types move from `types/*.d.ts` to `types/*.types.ts`

### Changed

- first-run, docs-init, README, and the hp-docs skill updated to the eleven-skill set; DEVELOPMENT.md health count corrected from 14 to 15 in first-run
- Duplication-audit feature file rewritten from a docs-refactor mode over slopo to the pure duplication rule, superseding the earlier tooling-mode decision
- AGENT_PROMPT, CHECKLIST, REVIEWER, first-run, README, and rule-audit templates now reference the testing contract
- AGENTS.md, AGENT_PROMPT (mandatory reading plus always-on reporting rule), CHECKLIST, REVIEWER, agents-audit, first-run, README, docs-init, and hp-docs skill now reference the security contract; DEVELOPMENT.md gained the always-on Security baseline section
- Evidence rules tightened: performance and benchmark numbers may come only from executed commands and recorded artifacts; package comparisons must cover activity, transitive dependencies, security surface, and when-not-to-use; lint/type suppression requires a recorded reason
- Cleanup: removed stale "Russian language" strict rule and drifted item counts in the hp-docs skill, aligned its Q2 with first-run non-JS options, docs-onboard minimum reading now includes TESTING/SECURITY contracts, docs-refactor compliance table gained a Security row, mini-project reading list references SECURITY.md
- Template packaging now includes the hp-docs `templates/` directory

## [1.4.2] - 2026-08-22

### Added

- Initialization Question 6: backend logging (hp_logger by HullPerse for Bun/Elysia backends, an ecosystem package, or none); recommendation status intentionally neutral until the canonical stack recommendation is revised
- Detailed per-skill descriptions in README (purpose, triggers, inputs for all six skills)

### Changed

- Repository language completed to full English: DECISIONS.md historical entries, CHANGELOG v1.0.0/v1.1.0 sections, and examples/mini-project translated; this overrides the earlier decision to keep the example in Russian as a translate-at-init demo
- Kept deliberately: Russian trigger phrases in skill descriptions and the bilingual deslop word-tag catalog

## [1.4.1] - 2026-08-22

### Changed

- Repository renamed `HullPerse/ai-docs` -> `HullPerse/hp_docs`; local folder renamed accordingly
- Skill `ai-docs` renamed to `hp-docs` (folder, frontmatter name, package.json); all cross-references in README, docs-init, docs-onboard, docs-refactor, first-run and sync scripts updated
- docs-init trigger list now includes both "install hp_docs" and legacy "install ai-docs"
- Pinned-version install example switched from a frozen tag to a `<tag>` placeholder

### Fixed

- skills/hp-docs/package.json: stale license field MIT -> Unlicense, version aligned to 1.4.1, files entry points to SKILL.md

## [1.4.0] - 2026-08-22

### Added

- Skill `docs-init`: agent-driven package installation for clean projects - installation state detection, runner question (npx/bunx/pnpm dlx), git-clone fallback without node, Windows `--copy` symlink fallback, verification of all six skills, handoff to first-run without duplicate questions
- README "Install via Your Agent" section with a copy-paste prompt for users
- Pinned-version install example via tag tree URL in README

### Documented

- Install semantics: CLI installs a snapshot of default branch at run time; updates via `npx skills update`; version pinning only through tag tree URLs

## [1.3.0] - 2026-08-22

### Added

- Clarification rule: the agent must restate its interpretation and ask before implementing when the goal, boundaries, or expected outcome are unclear (AGENT_PROMPT section 4, AGENTS.md key rules, CHECKLIST item)
- "Initialize .docs in Your Project" guide in README: both install paths, first-run steps, resulting file tree

### Changed

- Canonical template language switched from Russian to English: all `.docs/` templates, AGENTS.md, first-run.md translated
- Initialization Question 1 reworded: now controls the language of generated docs and agent communication; non-English choices are translated at generation time (deslop RU word tags stay bilingual by design)
- Russian v1.2 archived as git tag `v1.2-ru`
- examples/mini-project intentionally kept in Russian as a live demonstration of translate-at-init

## [1.1.0] - 2026-08-22

### Added

- Mandatory MCP tool check at session start (AGENT_PROMPT, CHECKLIST, AGENTS.md)
- Stack-adaptive data-flow rules: query library or background tasks, fixed at initialization
- Typing by language: TS / Rust / Python / Go variants in DEVELOPMENT.md
- Optional `product-spec.md` - feature-set source of truth (hpClean pattern)
- Initialization question N5 about the product spec in first-run
- Skill `docs-refactor` - bring a project to compliance with its own `.docs/`
- Skill `docs-onboard` - connect a new agent to a project with existing docs
- Sync scripts `scripts/sync-templates.ps1` / `.sh` with hash verification
- CI workflow `.github/workflows/docs-check.yml`: dashes, skill frontmatter, templates freshness
- Pre-commit hook `scripts/pre-commit`: dashes + any + component naming
- Filled docs example `examples/mini-project/`
- LICENSE (Unlicense) and skill versions in frontmatter

### Changed

- Skill canon moved from `.docs/skills/` to root `skills/` for `npx skills add` compatibility; distribution unchanged - copying into the target project
- first-run.md rewritten as one flow: MCP check, questions, skill installation, DESIGN presets, health check, deep analysis or new project
- Health check switched to real top-level section counters: AGENT_PROMPT 12, DEVELOPMENT 13, DESIGN 7, CHECKLIST 5, REVIEWER 9

## [1.0.0] - 2026-08-22

### Added

- Ponytail ladder (mode full) as an AGENT_PROMPT section; items in CHECKLIST
- Grill mode in the AGENT_PROMPT question protocol
- Deslop catalog: EN/RU word tags, structural patterns, voice preservation, self-check (DEVELOPMENT.md + `deslop` skill from 10 upstream sources)
- DESIGN.md design presets: Scandinavian (default), neo-brutalism, Zed dark
- Initialization questions: documentation language, package manager (Bun recommended), lint preset (ultracite+oxc recommended), design preset
- Optional ROADMAP.md and answers/ templates
- ASCII punctuation brought to its own rule across all files (em/en dash -> hyphen); vendor scandinavian-design kept verbatim
