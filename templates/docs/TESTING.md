# Testing and verification

## Policy

Do not write, generate, migrate or add test files by default. If a concrete server regression warrants a durable test, ask the user through the question tool, explain the behavior and risk, and wait for approval. Approval applies only to the described server tests. Frontend, UI and WASM tests are outside the default policy unless the user explicitly requests them. Existing tests remain available and must not be deleted merely because of this policy.

## Verification

- Verify changed behavior through existing entry points with targeted checks, direct reproduction, browser interaction or relevant existing tests. For fixes, reproduce the issue where practical and recheck the same scenario after the change.
- Use isolated temporary data for server probes. Never touch real user data, production databases, actual credentials or uncontrolled external requests.
- Report actual output, status and scope. A build proves compilation; a UI check proves the observed interaction. Do not imply wider coverage or invent benchmark numbers.
- Do not run redundant checks simply to fill a checklist. Documentation-only changes need reference and scope checks, not application builds.
- Check what the build script already runs. Use the standalone TypeScript check when skipping a build that includes it.
- For an approved server test, focus on a concrete behavior, deterministic inputs, expected state or error, and relevant boundaries such as auth, authorization, persistence, idempotency and concurrency. Use isolated databases and avoid mock-echo tests and timing sleeps.
- Verify explicit completion and cancellation for asynchronous work. Check failure and cleanup paths where the changed code acquires resources.
- When the user explicitly asks for a broader test strategy, read the `test-architect` and `test-reviewer` skills and keep the same policy for any unrequested tests.

## Existing checks

{{TESTING_COMMANDS}}
