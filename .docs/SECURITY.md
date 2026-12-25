# Security

## Profile and boundaries

hp_docs is a local development CLI and template package, not a running service. It has no authentication, database or server boundary.

| Boundary | Ownership and rule |
| --- | --- |
| Target filesystem | The CLI writes only planned relative paths under the chosen target directory. Resolve paths inside the target; never follow arbitrary absolute template destinations. |
| Existing files | Conflicts block writes unless `--force` was explicitly requested. `init` never edits existing manifests or configs. |
| Process execution | Only `bun install` with explicit `--install` after a successful create. Never run package scripts automatically from generated content. |
| Template content | Templates and skills are shipped source. Do not embed secrets, tokens, machine paths or hidden network calls. |
| Generated utilities | Starter modules must stay dependency-free and must not add telemetry, network, process or filesystem capabilities. |
| Skills distribution | Skills prompts only; installing via the skills CLI accesses GitHub and must be stated before running. |
| Dependencies | hp_docs runtime is dependency-free. Dev dependencies are limited to TypeScript and Bun types; generated projects pin verified package versions. |

## Change rules

- Validate CLI arguments and option combinations before planning files. Reject unknown layers, recipes and commands with a short error.
- Keep dry-run side-effect free. A dry-run must not create directories, write files, install packages or modify git state.
- Never overwrite differing existing files without explicit `--force`. Report conflicts and stop before writing anything.
- Avoid shell interpolation for paths and arguments. Use `spawnSync` with argument arrays and `cwd`; enable a shell only where Windows requires it for `bun`.
- Do not log environment values or secrets. Generated examples use local placeholder data only.
- Review new network, filesystem, process, secret or credential capabilities with the user when they alter the trust model.
- Report security problems found during any task with evidence and stop unsafe dependent work.
