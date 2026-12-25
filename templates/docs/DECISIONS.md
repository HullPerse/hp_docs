# Decisions

Current durable decisions by domain. Read this index, then search the relevant domain file by feature, module or concept. No calendar journal or full-history reading is required.

{{DECISIONS_INDEX_TABLE}}

## Recording decisions

Record an accepted choice that materially affects architecture, behavior, security, persistence, public contracts, UX or user preferences. Include worthwhile rejected or deferred alternatives and the condition for reconsideration. The agent chooses the appropriate domain and adds a new domain only as it becomes useful. Use stable IDs and short headings, date, status, decision, rationale, constraints and relevant source references where available.

Statuses: Accepted, Deferred, Rejected, Superseded. Update the existing topic in place when the user revises a decision; preserve a short note of the previous choice and reason if future work needs it. Keep conflicting prior decisions marked Superseded rather than making them active. Latest explicit user direction wins; ask when material uncertainty remains.

Routine fixes, lint cleanup, ordinary implementation details, raw verification logs and chat history belong in Git, the task report or a review artifact. Link to evidence instead of copying it. Do not require separate disposition or documentation questions when a task is already clear. Keep the index compact and update it only when the domain map changes.
