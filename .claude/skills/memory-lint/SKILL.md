---
name: memory-lint
description: Audit the project memory (.claude/wiki/, .claude/decisions/, backlog/) against its own rules and against the code, fix the wiki, and report what needs the user. Run on request, from time to time, to stop the memory from drifting.
disable-model-invocation: true
---

# Memory lint

Audit the project memory and bring it back in line. The rules are not in this skill: they are in the repo, and they win over anything below.

## 1. Read the rules and the material

- `CLAUDE.md` (the "Project memory" section and everything the memory must not repeat).
- `.claude/wiki/README.md`, `.claude/decisions/README.md`, `backlog/README.md`, then every page and ticket they cover.
- The project docs (`doc/`, `docs/`, `README.md`, `CONTRIBUTING.md`) as far as needed to spot duplicates.

Write the report in the language the memory files are written in.

## 2. Check

**Structure (all three folders)**
- Every page or ticket is listed in its index with a one-line summary that still matches its content; no index line points to a missing file.
- Rule of 3: a topic with 3 entries or more still sitting in `general.md` moves to `<topic>.md`, named like the matching page of the other folder if there is one. A topic page left with a single entry can go back to `general.md`.
- Each entry sits on the right page and in the right folder (a choice made with the user is a decision, a fact or pitfall is wiki, work to do is backlog).
- Entry length is not a finding. Only act on an entry that has turned into a story (incident log, audit, figures): keep the lasting part, leave the rest to git.

**Wiki against the code**
- Files, commands, paths, versions and config keys an entry mentions still exist and still behave as described; check them, don't guess.
- Duplicates: the same fact twice in the wiki, or already said by `CLAUDE.md` or the docs.
- A fact that has become structural (needed for most tasks) is proposed for `CLAUDE.md`.

**Decisions**
- The code contradicts a decision, or two decisions contradict each other.
- A decision that is really a fact or a pitfall, or that lost its *why*.

**Backlog**
- Tickets already done (the code is there) or obsolete (the problem is gone, or a decision rules the proposal out).
- Duplicates: two tickets on the same problem.
- Conflicts: two tickets whose proposals contradict each other or touch the same code in incompatible ways.
- A `ready` ticket that still has open questions.

## 3. Act

- **Wiki and indexes**: Claude owns them. Fix directly: delete what is false or duplicated, correct what drifted, move entries, split or merge pages, update the indexes.
- **Moving content between pages or folders**: do it, as long as the wording of a decision is left untouched.
- **Decisions and backlog content**: never change or delete on your own. List each finding with the proposed fix and wait for the user.
- Do not commit; the changes stay in the working tree for the user to review.

## 4. Report

Short, grouped in three parts, each item one line with the file:

1. **Fixed**: what was changed in the wiki and indexes, and why.
2. **Needs your call**: decisions and backlog findings, each with a proposed fix.
3. **Checked, nothing to say**: one line listing what was verified, so silence is not mistaken for skipping.
