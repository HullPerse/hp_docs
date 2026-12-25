# Reviews

Review artifacts for independent review runs and finding sets too long for the chat. One file per run: `{scope}-{date}.md`. Created only when findings exist; an empty review creates nothing.

- Statuses: open, awaiting user decision, ready for implementation, resolved after re-review.
- Each finding carries a stable ID (`R-{date}-{number}`), severity, category, file and symbol evidence, and remediation options.
- A reviewer never fixes code and never edits `.docs/` outside `reviews/`.
- Finding sets longer than about 40 lines land here, with verdict, top findings and path reported in the chat.
