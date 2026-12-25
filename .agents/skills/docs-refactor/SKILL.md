---
name: docs-refactor
version: 1.0.0
description: >
  Bring an existing codebase to compliance with its own .docs/ rules. Runs a rule
  compliance audit across file organization, naming, typing, data flow, state management,
  UI states, anti-slop and tests; classifies findings; gets a disposition per work
  package; executes approved fixes with tests and re-verification. Use when the user asks
  to "приведи проект к правилам", "рефакторни по доскам", "compliance pass",
  "проверь соответствие .docs", or after an audit recommends a compliance
  refactor. Requires an initialized, placeholder-free .docs/ in the project.
---

# Docs Refactor

Brings existing code into compliance with the project's own rules from `.docs/`. This is not free-form refactoring: the only permitted source of requirements is the project's documentation.

## Preconditions

- `.docs/` exists and follows the v2 structure. If it is missing, run the `hp-docs` skill and initialize through the CLI first.
- Read before auditing: root `AGENTS.md`, `.docs/DEVELOPMENT.md`, `.docs/DECISIONS.md` plus the relevant `.docs/decisions/*.md`, `.docs/TESTING.md`, `.docs/SECURITY.md`, `.docs/DESIGN.md` for UI parts and `.docs/PERFORMANCE.md` when present.
- List available MCP tools and keep the list.
- Quick rule-freshness check: when a rule contradicts the actual code everywhere, that is a stale-rule finding, not a code finding. Flag it and ask the user; never silently follow a stale rule.
- Respect `.docs/TESTING.md`: do not add test files unless the user explicitly approves the exact server tests.

## Scope

If the user did not specify an area - ask: whole project, one module, or specific rule groups. Never guess from recently modified files.

For a read-only general audit without fixes, use the `review-audit` skill instead: it runs the same compliance table plus the over-engineering, duplication, and spot-check axes and ends at disposition, with no code changes.

## Compliance audit

Walk every rule area and collect violations:

Collect with scripted sweeps: one search or count command per area, the table as the output, `file:line` only for findings.

| Area | What is checked |
| --- | --- |
| File organization | Naming (casing, suffixes), directory boundaries (`types/`, `lib/`, `config/`, `hooks/`, `api/` or project equivalents), local types/helpers outside pinned locations |
| Typing | The project language rules from DEVELOPMENT.md (TS any/unknown, Rust unsafe, Python Any, Go error values) |
| Data flow | The fixed model: query rules (one query per file, `data` without renaming, isLoading/isError/isFetching) or background tasks (UI never blocks, event subscriptions) |
| State | Single source of truth, no duplication between stores, server state in queries where applicable |
| UI/UX | Implemented loading/error/empty/disabled/stale states, focus indicators, design tokens instead of hardcoded values, duplicate components |
| Anti-slop / deslop | Comment-parrots, debug logs, dead code, placeholder data, em/en dashes in texts, dictionary word tags in documentation |
| Over-engineering (ponytail lens) | Speculative abstractions, one-implementation interfaces, unrequested configurability, reimplemented stdlib/native/installed solutions, missing `ponytail:` ceiling markers |
| Security | SECURITY.md contract: capability budget versus actual outbound calls, secrets hygiene, recorded audit commands runnable and current |
| Tests | Testing policy from TESTING.md: existing tests respected, no new test files without explicit approval, scoped verification evidence and no mock-echo tests |

Report format:

```markdown
| Rule | Status | Violations | Files |
|---|---|---|---|
| Component names camelCase+suffix | FAIL | 7 | foo-bar.tsx, ... |
| No explicit any | PASS | 0 | - |
| One query per file | WARN | 2 | lobby.api.ts (justified) |
```

Classify every finding group: Blocker (safety/data loss), Risk, Gap, Optimization, Cleanup.

## Disposition per work package

Group findings into packages (by area or by user scope) and request a disposition for each separately:

- **fix now** - executed in this task;
- **defer** - recorded in the relevant domain file under `.docs/decisions/` with a return condition (an optional feature note may hold detail);
- **reject** - recorded in the relevant domain file with a reason; the rule then either stays as an accepted exception or changes through a separate decision.

Never mix packages: one disposition covers one coherent set of changes.

## Execution

For each approved package:

1. A short bite-sized plan: file path, concrete change, verification command, rollback note; one file, one behavior, one verification per step.
2. Minimal coherent changes; nothing beyond the rule.
3. Follow `.docs/TESTING.md`: verify changed behavior with the narrowest meaningful check; do not add tests without explicit approval.
4. Two-stage review per step: spec compliance first (does the change match the rule and plan), then quality (typing, anti-slop, states). Critical findings block the next step.
5. Package verification: lint, typecheck, relevant tests; rescan of the fixed rule; verification-before-completion (reproduce, fix, rerun, show output).
6. Report each package separately, never as one mega-diff.

Constraints:

- No unrelated improvements along the way; anything extra becomes a separate finding with its own disposition.
- Mass file renames only through tools with explicit UTF-8 handling and content verification after writing.
- A Blocker stops everything until the user resolves it.
- Record accepted decisions in the relevant `.docs/decisions/*.md` domain before the final report; for large campaigns point to `review-audit` and `.docs/reviews/` for independent evidence.

## Response format

Audit (compliance table) -> Packages and dispositions -> Per-package progress -> Verification (passed/failed/skipped/unavailable) -> Final state: what was brought to compliance, what was deferred, remaining risks.
