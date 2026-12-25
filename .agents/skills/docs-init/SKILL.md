---
name: docs-init
version: 2.0.0
description: >
  Install and initialize hp_docs v2 skills in a HullPerse project. Installs the 13 bundled
  skills, verifies them, then hands off to the hp-docs skill and the @hullperse/hp-docs CLI.
  Use when the user says "install hp_docs", "поставь hp_docs", "настрой доки", or when
  .agents/skills/ contains hp-docs but the project has no AGENTS.md or .docs/.
---

# Docs Init

Installs the hp_docs skills and starts initialization. The CLI owns all questions, templates and files; this skill must not duplicate them.

## Step 1: Detect state

1. `.agents/skills/hp-docs/SKILL.md` exists -> skills are installed; go to step 3.
2. Neither `AGENTS.md` nor `.docs/` exists -> continue with installation.
3. `AGENTS.md` and `.docs/` both exist -> project is initialized; suggest `docs-onboard` and stop.

## Step 2: Install skills

Use the runner available in the project. For a HullPerse project Bun is normally present.

```bash
bunx skills add HullPerse/hp_docs --skill '*' -y
```

If symlinks fail on Windows, add `--copy`. If no JS runtime exists, clone the repository and copy `skills/*` into `.agents/skills/`.

## Step 3: Verify

Confirm all 13 skills are present and each `SKILL.md` has `name` and `description` frontmatter:

`hp-docs`, `deslop`, `docs-refactor`, `docs-onboard`, `docs-init`, `hp-docs-update`, `test-architect`, `test-reviewer`, `security-audit`, `project-documentation`, `review-audit`, `code-cleanup`, `deep-performance`.

`scandinavian-design` is intentionally absent in v2. If the install is broken, report it and stop.

## Step 4: Initialize through the CLI

Read `.agents/skills/hp-docs/SKILL.md` and follow its agent flow. The CLI command is:

```bash
bunx @hullperse/hp-docs init --dry-run --json
```

or `create` for a new project. Ask only for missing decisions through the agent question tool, then run the CLI with the chosen flags. Do not ask the old v1 initialization questions (documentation language, package manager, lint preset, design preset, product spec, backend logging, security profile, utility multiselect): they no longer exist in v2.

## Step 5: Report

Report:

- installation method and target;
- that all 13 skills were verified;
- what the CLI wrote or why it refused;
- next steps reported by the CLI;
- how to update skills later (`bunx skills update hp-docs`).

## Rules

- Do not modify files under `.agents/skills/` that the skills CLI manages.
- Installation commands access GitHub; state that before running them.
- Never copy templates by hand. Use the CLI.
- v2 supports only the HullPerse stack.
