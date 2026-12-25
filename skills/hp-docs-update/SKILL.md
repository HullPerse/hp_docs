---
name: hp-docs-update
version: 2.0.0
description: >
  Update a v2 hp_docs project to a newer v2 template version without losing project
  edits. Reads .docs/hp-docs.meta.json, compares project files with the matching CLI
  templates, and applies changes only after a dry-run plan and explicit approval.
  Use when the user says "обнови доки hp_docs", "update hp-docs", or after a v2 CLI
  minor release. Never migrates v1 projects.
---

# HP Docs Update

Updates template-generated files of an initialized **v2** project. v1 projects keep their v1 files; v2 deliberately has no v1 -> v2 migration.

## Scope

- May change template-generated files listed in `.docs/hp-docs.meta.json`: `AGENTS.md`, `.docs/DEVELOPMENT.md`, `.docs/TESTING.md`, `.docs/SECURITY.md`, optional `.docs/DESIGN.md` and `.docs/PERFORMANCE.md`, `.docs/decisions/project.md` only if it still contains only generated starter decisions.
- Never touch: existing accepted decisions, domain files with project decisions, `.docs/reviews/`, feature notes, project code, manifests or configs.
- `hp-docs.meta.json` records `version`, `mode`, `recipe`, `layers`, `design` and `performance`. A v1 metadata shape (for example no `layers`) means this is not a v2 project: stop and tell the user.

## Procedure

1. Read `.docs/hp-docs.meta.json`. If missing or not v2, stop and report why.
2. Determine the target v2 version and the matching CLI package. Prepare a reference copy by generating the same shape in a temporary directory:
   ```bash
   bunx @hullperse/hp-docs create <temp-dir> --recipe <recipe> --layers <layers> --name "<name>" --description "<description>" --yes --json
   ```
   Use the same recipe, layers, design and performance settings as the metadata. This is a reference only; do not copy it over the project.
3. Compare the reference files with the project files, focusing on generated files. Classify each as ADD, KEEP, or CONFLICT. A CONFLICT means the project changed generated content or the template changed structurally.
4. Show a dry-run plan. For every CONFLICT, preserve project-specific facts (commands, boundaries, design notes, accepted rules) and the user's edits; never silently drop them. Ask the user about any merge that would remove content.
5. After explicit approval, apply only the approved changes. Update `version` in `.docs/hp-docs.meta.json`. Do not edit existing decision entries; if the update itself is a durable project choice, record a short new decision in the right domain file.
6. Verify: no placeholders remain, static rules match the target version, project-specific content is intact, and files are valid Markdown/JSON. Report ADD/KEEP/CONFLICT outcomes and preserved edits.

## Rules

- No automatic application: a plan without approval is not an update.
- Never reformat unrelated files.
- If a template changed a rule that conflicts with an accepted project decision, ask the user which wins; latest explicit user direction wins after the answer.
- For v1 projects, point to the `v1.10.0` tag and leave the project on v1.
