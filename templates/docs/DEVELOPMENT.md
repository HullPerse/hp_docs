# Development

## Architecture and ownership

The manifests and configs are authoritative for versions.

{{STACK_SUMMARY}}

{{OWNERSHIP_TABLE}}

{{DIRECTORY_NOTES}}

{{#if hpUtils}}
### hp_utils reuse

`@hullperse/hp_utils` resolves to the local workspace package `packages/hp-utils` through `workspace:*`. The package exposes TypeScript source directly to Bun and Vite. Preserve existing public import paths and package-owned contracts.

| Module | Use when applicable |
| --- | --- |
| `attempt` | Capture fallible work and synchronous throws without ad hoc try/catch blocks. |
| `signal` | Group client state, batch changes and derive values. |
| `pacer` | Debounce, throttle, delay or schedule cancellable work. |
| `hotkeys` | Parse keyboard chords and manage shortcut listeners with cleanup. |
| `resize` | Reuse rectangle resize math and coalesced ResizeObserver work. |

These starter modules are a base, not the full upstream package. Replace or extend them inside the workspace without changing the public import paths used by the application.
{{/if}}

## File naming and organization

- Handwritten application modules use `{name}.{type}.{format}`. Use lowercase dot-suffix names: a single concept, then its role or parent topic, then the extension. Ask through the question tool before introducing a new camelCase filename or folder. Code identifiers keep normal language conventions.
- Examples: `profile.utils.ts`, `button.component.tsx`, `health.hook.ts`, `user.store.ts`, `auth.schema.ts`. Type declarations use `.d.ts`, styles use `.css`.
- A large topic may split into a folder of that topic while keeping its suffix and role meaningful. Avoid new categories without a concrete purpose.
- One React component per file. Extract substantial subcomponents into the parent topic folder. No barrel files or `export *` when a direct import is available.
- Named TypeScript types, interfaces and enums belong under the shared `types` directory: `src/types/**/*.d.ts` in the compact layout or the owning package's `types` directory in the split layout. Inline one-use parameter shapes are allowed. Prefer `type` for data and unions and `interface` for shared object contracts.
- React hooks belong under `hooks/**/*.hook.ts`. Move a utility into a hook only when it owns React lifecycle or reactive state. Pure helpers stay in `lib/**/*.utils.ts`.
- Static data, repeated copy, limits and meaningful constants belong in `config/**/*.config.ts`. Local self-evident literals may stay inline. Group config by domain.
- Exceptions: toolchain and entry names (`App.tsx`, `main.tsx`, `__router.ts`), approved legacy names, Rust conventions, generated bindings and migration files, and external asset names. Do not rename them incidentally. Ask before changing naming policy.

## TypeScript and code style

- No explicit `any`. Use precise domain types and inferred API responses. Before using `unknown`, audit available schemas, inferred types and library generics. Use `unknown` only at external input or framework error boundaries and narrow or validate it immediately.
- Avoid type assertions (`as`, angle-bracket casts, `as const`) and non-null assertions. Use annotations, `satisfies`, discriminated unions, validation and narrowing. Import aliases such as `import type { X as Y }` are not assertions.
- Supply explicit type arguments for React `useState`, `useRef`, `useMemo`, `useCallback`, `useContext`, `useEffectEvent` and `useReducer`. Use inference for obvious primitives and functions unless an annotation makes the contract clearer.
- Prefer typed `Record` or mapped handlers for stable dispatch and config. Derive keys from the domain union. Prefer conditionals where typing is clearer. Avoid nested ternaries and long compound conditions; name meaningful predicates. Use early returns for failed preconditions. Keep inspection, side effects and state updates separate when they have distinct purposes. Multiline statement bodies use braces; short single-line guards may omit them.
- Minimize optional chaining in control flow. Guard a nullable resource once before related operations instead of repeating `?.` on the same value. Keep optional access for genuinely independent lookups and cleanup.
- Prefer arrow-function properties for API or worker class methods. Avoid classes for pure stateless helpers.
- Use the project's error helpers for fallible work. Never swallow errors or leave promises unhandled. Preserve cleanup and cancellation when an error occurs.
- Rare comments only. Brief JSDoc is allowed for complex helpers, invariants and config constraints in `lib` or `config`. Do not add prose comments to ordinary source or use TODO comments instead of recording a decision.

## Code simplicity and complexity

- Treat readability, simplicity and maintainability as implementation requirements. Keep functions, hooks, components and methods focused on one responsibility.
- Separate orchestration, state management, domain logic and side effects when they become independently complex.
- Keep React hooks focused on lifecycle, subscriptions and React integration. Extract substantial stateful controllers, queues, schedulers and state machines into framework-independent modules.
- Prefer early returns, flat control flow and explicit state transitions. Avoid excessive nesting, unnecessary recursion, mutable closure state and interdependent boolean flags.
- Prefer cohesive classes for long-lived mutable state when they clarify ownership and lifecycle. Keep simple stateless operations as functions.
- Reuse and simplify before extracting. Split by concept and require a concrete readability, correctness or reuse benefit for new helpers, wrappers and abstractions.
- Review functions above roughly 40 to 50 lines, nesting beyond three levels, many mutable variables or multiple independent responsibilities. Treat these as review triggers, not automatic failure, and preserve lint thresholds.
- Before completing a task, review changed code for unnecessary complexity, duplicated logic, hidden dependencies and unstable lifecycles. Simplify while preserving behavior and scope.

## State and data flow

{{STATE_FLOW}}

## Lint and verification

Lint configuration is copied into the repository and owned by the project. This repository keeps the shared rules in `{{LINT_DIR}}` and wires them through the root Vite Plus configuration. Do not disable a rule to hide a violation; fix the cause or record an approved exception with its reason and narrow scope.

{{LINT_RULES_TABLE}}

Use the project's existing scripts listed in [AGENTS](../AGENTS.md#verification) and [TESTING](TESTING.md). Run the narrowest meaningful check during development. For a final TypeScript change run the project lint command and the build or typecheck command that covers the affected layer. For lint-only fixes, one final lint run suffices. For documentation or skill files, check references, text, diff and scope without running application checks. Report exact run results and any relevant pre-existing failure.

## Reviews

Read-only audit unless the user requested changes. Trace the relevant entry points, inspect callers, evidence, data flow, security, cleanup, usability and code organization. Report findings ordered by severity: Blocker, High, Medium, Low, Gap, Optimization, Cleanup. Use file and symbol evidence and concrete effects; distinguish hypotheses, risks and verified defects. Offer one minimal fix and alternatives only where needed. Long review artifacts go in `.docs/reviews/<scope>-<date>.md`; one file per run, preserving prior evidence.

## Documentation and Git

Use decision domains for durable choices, feature notes for complex agreed requirements or deferred work, and reviews for evidence. Keep current behavior in the relevant document and link to source, test or command evidence. Avoid repeating content across files, fake examples, boilerplate and unmeasured claims. New feature notes are optional and follow complexity. Write documentation in English Markdown and UTF-8. Keep reports concise; comparisons use real BEFORE/AFTER values or observed facts.

For an explicitly requested commit, inspect the working and staged diffs, stage only approved paths or hunks and keep unrelated changes out. Use concise English Conventional Commits such as `feat(profile): ...`, `fix(worker): ...`. Do not commit, push or rewrite history without explicit instruction.

## Skills

Installed project skills live in `.agents/skills/`. Use `docs-onboard` for entering the project, `docs-refactor` for approved rule-compliance fixes, `review-audit` for read-only audits, `code-cleanup` for behavior-preserving cleanup, `deep-performance` for measured hot-path work, `security-audit` for scoped security reviews, `deslop` for prose and `project-documentation` for derived product documentation. Test skills are subordinate to [TESTING](TESTING.md). Updating a skill must preserve project-specific guidance at its top if the skill was adapted locally.
