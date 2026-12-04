# Three reviewers, one report

Shared by `/review-plan` and `/review-code`: the procedure. What each reviewer looks at is in
[`angles.md`](angles.md).

## Briefing

Launch 3 `general-purpose` agents in ONE message, so they run in parallel. Each prompt holds its
angle (and only its own), the paths of what to review, and this, verbatim:

> Review this for the repo at `<repo path>`. First read `CLAUDE.md`, `.claude/decisions/README.md`,
> `.claude/wiki/README.md`, `backlog/README.md` and the pages they point to for the subject, then the
> code involved. The wiki also lists what earlier reviews wrongly flagged: do not raise it again.
>
> Check before you claim: read the code a finding is about, follow the callers and the data, and run
> what settles it (the related tests, commands in `CLAUDE.md`, or a script of yours) before writing
> it down. A finding you have not checked is not a finding. Never run the whole suite.
>
> Change no file of the repo: two other reviewers read and test the same working tree at the same
> time. Write your scripts outside it (the session scratchpad, or `/tmp`). If you suspect a test
> would also pass on the old code, say so as a finding; do not mutate the code to prove it.
>
> Stay on your angle: the other two are covered. Return at most 10 findings (or the limit
> `angles.md` sets), most severe first; a `[minor]` only if it is nearly free to fix. Each with:
> title; severity (below); where (`file:line` or plan section); the problem, with a concrete
> failure (inputs or state → wrong result) or the rule or decision broken; how you checked it; the
> proposed fix; kind: `fix` (the answer is clear), `decide` (a real choice for the maintainer, with
> the options), `ticket` (related, but outside this change). No finding is a valid answer: say it
> in one line.
>
> - `[blocking]` settle before going on: bug, data loss or corruption, security, regression of a
>   current behaviour, contradiction with a decision.
> - `[major]` real cost if ignored (maintenance, UX, performance), but does not block.
> - `[minor]` comfort, consistency, cosmetics.

Never add your own opinion of the plan or the code: an agent handed a conclusion returns it
confirmed.

## Consolidating

- Merge the duplicates.
- Check every finding yourself in the code: reviewers are wrong in the same confident tone as when
  they are right. The reviewer's kind and severity are a proposal; yours is final.
- For each test flagged as passing on the old code, revert-verify it now that the reviewers are
  done: put the old code back, run the test, restore, check `git diff`.
- Sort each finding into exactly one of:
  - **Discarded**: wrong, already handled, or not worth it. When the reason is not obvious from the
    code (a null that cannot happen, a case handled elsewhere), write it in `.claude/wiki/`, so the
    next reviews do not raise it again.
  - **Fixed**: clear and within scope. Apply it to the plan, or to the code: a bug gets its failing
    test first, then the related tests run again.
  - **Ticket**: right, but outside the change. Write nothing in `backlog/` before the user agrees.
  - **To decide**: a choice that is the user's (behaviour, wording, trade-off, a decision to revisit).
- One pass only. Run a reviewer again only when a `[blocking]` fix changed the design, and then only
  that angle, on the part that changed.

## Report

In the conversation's language, one line per item, most severe first within each part, in this
order, so that what needs an answer comes last, where the user will answer from:

1. **Discarded**: the finding and why. Never drop one silently: you are judging your own work and
   the user must be able to overrule you.
2. **Fixed**: what changed.
3. **Tickets to create**: `[major] title: the problem in one line`.
4. **To check by hand** (`/review-code` only): the test procedure, as its skill says.
5. **To decide**: `[blocking] question (where) → options, your recommendation`.

An empty part gets one line saying so, so silence is not mistaken for skipping.

## Once the user has answered

- Apply what they decided, to the plan or the code.
- Write the accepted tickets in `backlog/`, following its README.
- After `/review-code`, close the change: write each settled choice in `.claude/decisions/` (what
  was chosen, why, what was rejected), following its README, and the pitfalls met on the way in
  `.claude/wiki/`; delete the ticket the change completes, as `backlog/README.md` says; then delete
  the plan. It is a working file: what is not moved out of it is lost with it.
- Commit, or not, as `CLAUDE.md` says.
