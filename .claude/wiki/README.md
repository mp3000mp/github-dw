# Wiki: index

Facts, pitfalls and non-obvious context, kept by Claude for future tasks, readable by anyone.

## Pages

- [general.md](general.md): pitfalls and context with no topic page yet; read at the start of every task

## Rules

- **What goes here**: what would waste time to rediscover: environment pitfalls, tool quirks, non-obvious behaviour, maintenance tips. Not a choice made with the user (→ `../decisions/`), not code structure or what `CLAUDE.md` and the README already say, not the details of a fix (git log).
- **When**: after something that would change how a future task is approached. When in doubt, don't write: a short, accurate wiki beats an exhaustive log.
- **Authority**: you maintain it yourself: fix or delete an entry as soon as it turns wrong. A fact that becomes structural moves up to `CLAUDE.md`.
- **Format**: one bullet per fact under a heading (Environment, Tests…), about 5 lines: the fact, then *why* it matters or the trap it avoids (`: otherwise…`). A date only when it helps (e.g. "since 2026-11-15").
- **Pages by topic, rule of 3**: as soon as a topic has 3 entries, move them to `<topic>.md` (it opens with 3 to 5 lines on how the topic works, then the entries; same name as the matching decisions page, if any) and list it above. Flat folder, no subfolders.
- **Index**: every page is listed above with one line saying what it covers and when to read it ("read before touching …"), so that only the relevant page gets opened.
- Versioned with the repo: an update goes in the same commit as the change it relates to.
