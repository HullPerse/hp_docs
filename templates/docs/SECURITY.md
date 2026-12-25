# Security

## Profile and boundaries

{{SECURITY_PROFILE_SUMMARY}}

{{SECURITY_BOUNDARIES_TABLE}}

This inventory identifies entry points, not a completed security certificate. Inspect the affected handlers before making guarantees.

## Change rules

- Validate external values at the actual receiving boundary. Use runtime schemas, typed parsed data and explicit limits. Never bypass validation with `as`, `any` or unchecked `unknown`.
- Enforce session, ownership and membership checks on the server for reads, writes and socket or streaming subscriptions. Revalidate relevant state when access changes. Prefer existing access and session helpers.
- Preserve session expiry, cookie flags, origin protections, rate limits and public/private projections. Do not log raw passwords, session tokens, cookies, secrets or private payloads. Log safe exception types and request context.
- Bound input sizes, image and file dimensions, parser work, message frequency, connection retention and retry loops. Validate filenames and paths before filesystem operations.
- Keep schema changes and migrations consistent with existing data. Use transactions where operations must be atomic, parameterized queries, and recoverable error behavior. Do not verify against a real user database.
- Review new network, filesystem, process, secret, credential and execution capabilities with the user when they materially alter the trust model. Keep lockfiles current and investigate dependency advisories when relevant.
- Report security problems found during any task with evidence. Stop unsafe dependent work on serious exploitable flaws and propose a scoped fix. Never claim a clean audit from compilation alone.

For a security review use the local `security-audit` skill and relevant project checks. Do not run destructive or live credential probes.
