---
name: docs-onboard
version: 2.0.0
description: >
  Connect a fresh agent chat to a project that already has AGENTS.md and .docs/.
  Reads the entry point, follows its task-scoped reading list, checks available MCP tools,
  and returns a compact session contract summary so the agent works by project rules
  instead of guessing. Use at the start of a session, when the user says "прочитай доки",
  "онбордь", "загрузи правила проекта", or when AGENTS.md references .docs/.
---

# Docs Onboard

Outcome: the agent in the current chat knows the project contract and proves it read the relevant parts.

## Precondition

Root `AGENTS.md` exists and references `.docs/`. If `.docs/` is missing or still contains placeholders, do not onboard; use the `hp-docs` skill to initialize or repair it with the CLI.

## Procedure

1. **Read the entry point.** Read `AGENTS.md` fully and extract the reading list, hard rules and verification commands.
2. **Read by section.** Build a heading index for the documents that matter to the task, then read only those sections:
   - `.docs/DEVELOPMENT.md`: architecture and ownership, file naming, typing and type rules, state/data flow, lint and verification;
   - `.docs/DECISIONS.md` as an index, then the relevant `.docs/decisions/*.md` files by topic; do not read all decision history;
   - `.docs/TESTING.md` before verification or any test discussion;
   - `.docs/SECURITY.md` before trust boundaries, auth, input, network, secrets or persistence;
   - `.docs/DESIGN.md` for UI work; `.docs/PERFORMANCE.md` for hot paths, caches, workers or measurements.
   Name sections outside the task scope as not read yet. Never skip a section the task depends on.
3. **Check tools.** Enumerate available MCP servers and tools in one action. Use documentation tools for library/API claims and browser tools for UI verification when available.
4. **Return the compact contract summary**:

```markdown
## Project contract: <name>

Layout and stack: ...
Commands: lint / typecheck / build / dev via ...

Hard rules:
- ...
- ... (7-10 items max)

Source of truth: user > AGENTS + .docs contracts > domain decisions > design/README > code.

Relevant decisions (<domain>):
- <ID> <heading>: <decision in one line>
- ...

Unverified areas: ... or "everything in scope read".
Not yet read (outside this task's scope): ... or "none".
```

5. **Ready.** Ask for the task if none was named. Work by the contract without re-reading the same sections in this session.

## Constraints

- Onboarding changes nothing: no code, no `.docs/`, no settings.
- Do not dump file contents into the chat; return only the summary.
- Surface contradictions between documents as findings and ask; never choose silently.
- A missing mandatory file is reported plainly; restore it from the `hp-docs` templates through the CLI, not by hand.
- The testing policy in v2 is restrictive by default: no new tests without explicit approval.
