# Testing and verification

## Policy

Do not add test files by default. This package is verified with type checking, structural smoke checks and real generated-fixture checks. If a regression in the CLI or templates warrants an automated test, propose it with the exact behavior and risk and wait for explicit user approval.

## Verification

- Use `bun run verify` after CLI or template changes. It generates compact and split fixtures in a temporary directory, checks expected files, verifies no unreplaced template tags leak, and checks that `init --dry-run` detects a generated project without writing.
- For changes that affect generated project commands or runtime, run the real fixture checks in a temporary directory: `bun install`, `bun run lint`, `bun run build`. The build includes the TypeScript project check. Run `bun run build:server` separately for compact API fixtures. For WASM fixtures also run `cargo test --manifest-path wasm/Cargo.toml`.
- Run `bun run typecheck` for CLI TypeScript changes.
- Run `bun scripts/sync-skills.ts` after editing any `skills/**/SKILL.md`; CI fails when `.agents/skills` differs.
- Documentation-only changes need link, reference and scope checks. Do not install generated dependencies for Markdown-only edits.
- Report exact commands, outcomes and scope. A successful build proves compilation; it does not prove generated runtime behavior without a start or probe.
- Do not run destructive or credential-using checks. Temporary fixtures belong under the OS temp directory and may be removed after verification.

For a recurring failure in an agent workflow, reduce one actual case to a sanitized task and state what a correct result must do. Replay it with the original instructions in a disposable copy, confirm the failure, then repeat with the revised instructions and the same inputs. A manual replay is enough to start.

## Existing checks

| Check | Command or evidence |
| --- | --- |
| TypeScript | `bun run typecheck` |
| CLI help | `bun run hp-docs -- --help` |
| Structural smoke | `bun run verify` |
| Skill mirror | `bun scripts/sync-skills.ts` |
| Generated compact fixture | `bun install && bun run lint && bun run build`; `bun run build:server` when `api` is selected |
| Generated split fixture | `bun install && bun run lint && bun run build`; `cargo test --manifest-path wasm/Cargo.toml` when `wasm` is selected |
| Runtime smoke | Start generated API/web when the change touches the scaffold runtime; use temporary data only |
