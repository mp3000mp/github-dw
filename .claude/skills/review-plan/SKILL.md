---
name: review-plan
description: Write the plan of a big change, have it reviewed by 3 agents with distinct angles, then consolidate - fix the plan, submit the points to decide and the tickets to create. Run it on your own as soon as the plan of a big change (criteria in CLAUDE.md) is written, before coding; never for a fix or a small change.
---

# Plan review

When to use it is in `CLAUDE.md` (big changes); it prevails over this skill. The user can force a
review or skip it in a word.

## 1. The plan

In `.claude/plans/<topic>.md` (gitignored: a working file for whoever codes, not memory). If it does
not exist, write it from the conversation, after reading what `CLAUDE.md` says to read for the
subject and checking `backlog/` for a ticket that covers the request. As short as the change allows:

- **Goal**: what the change is for, in two or three lines; the backlog ticket it starts from, if any.
- **Today**: how it works now, as the user sees it, and the files that do it. Skip only if trivial.
- **Target**: how it will work, what changes for the user and for the data already written.
- **Acceptance criteria**: a short list of `when …, then …`, each one checkable: `/review-code`
  checks the code against them one by one, so the code is judged on what was asked, not only on
  the plan's steps.
- **Steps**: in order, with the files touched; a migration says whether it rewrites existing values.
  If the steps add up to a diff too big to review in one go (roughly 1000 lines, lockfiles and
  generated files aside), cut them into lots, each coded and reviewed on its own.
- **Tests**: which test proves each acceptance criterion, and at which level; for what no automated
  test can show (a screen, a gesture, a browser extension), the manual check.
- **Deploy and rollback**, when there is a migration or a contract change: order of migration and
  code, data already in production, how to go back.
- **Out of scope**: what is related but left out.
- **Open questions**: what you could not settle alone.

Show the user Today → Target when the gap is not trivial: a misunderstood current behaviour shows
there, not in the code.

## 2. Review

Follow [`../review-code/consolidate.md`](../review-code/consolidate.md) with the **plan** angles of
[`../review-code/angles.md`](../review-code/angles.md). Give each reviewer the plan's path. Fixes go
into the plan file.

## 3. Report

As `consolidate.md` says. Do not code until the user has settled the points to decide and
validated the plan.
