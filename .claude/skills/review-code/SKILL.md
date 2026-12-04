---
name: review-code
description: Have the finished code of a big change reviewed by 3 agents with distinct angles, then consolidate - fix what is clear, submit the points to decide and the tickets to create. Run it on your own as soon as the development of a big change (criteria in CLAUDE.md) is done, before handing back; never for a fix or a small change.
---

# Code review

When to use it is in `CLAUDE.md` (big changes); it prevails over this skill. The user can force a
review or skip it in a word.

## 1. The change

- The diff is everything since the branch left `main`, committed or not:
  `git diff $(git merge-base main HEAD)`, plus the untracked files of `git status --porcelain`.
- The working tree may hold changes older than this task: list the files that belong to it and give
  the reviewers only those.
- The plan, if the change had one: `.claude/plans/<topic>.md`, as the intent, not as a verdict.
- The Stop hook's checks must be green first: reviewers are not there to find what tooling finds.
- A diff over roughly 1000 lines (lockfiles and generated files aside) is reviewed by lots (a layer,
  a step of the plan), one review per lot: past that size reviewers skim and miss.

## 2. Review

Follow [`consolidate.md`](consolidate.md) with the **code** angles of [`angles.md`](angles.md).
Give each reviewer the commands above and the list of files rather than the diff itself.

## 3. Check it for real

- Check each acceptance criterion of the plan against the code and the tests; one not met is a
  finding like the others.
- For a visible change, run it when you can (the app, a browser through Playwright) and follow the
  path the user will take.
- What you cannot run yourself (a gesture, a device, a browser extension, a real account): put in the
  report, under **To check by hand**, a short test procedure unless it is trivial: where to go, what
  to do, what should be seen. The user runs it; their result counts as a finding.

## 4. Report

As `consolidate.md` says, which ends with closing the change and deleting the plan.
