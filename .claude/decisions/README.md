# Decisions: index

Decisions made with the user: what, *why*, and what was rejected (lightweight ADRs). Kept by Claude, readable by anyone.

## Pages

- [general.md](general.md): decisions with no topic page yet; read before changing a behaviour or a structure

## Rules

- **What goes here**: a choice validated with the user (architecture, library, business rule, behaviour they asked for, approach tried then abandoned). Not a fact or a pitfall (→ `../wiki/`), not work to do (→ `backlog/`), not what the code or git already says.
- **Authority**: never change or delete a decision on your own, even if you would do better: propose it to the user. When a decision is overturned, rewrite the entry (new date, what changed and why) instead of stacking a contradictory one.
- **Format**: one entry = `- **YYYY-MM-DD**: ` + what, *why* and what was rejected, 5 lines max, newest first. If it overflows, it is usually a story (incident, audit, figures): keep the decision here, put the lasting context in `../wiki/`, leave the rest to git.
- **Pages by topic, rule of 3**: as soon as a topic has 3 entries, move them to `<topic>.md` (it opens with 3 to 5 lines on how the topic works, then the entries; same name as the matching wiki page, if any) and list it above. Flat folder, no subfolders.
- **Index**: every page is listed above with one line saying what it covers and when to read it ("read before touching …"), so that only the relevant page gets opened.
- Versioned with the repo: an update goes in the same commit as the change it relates to.
