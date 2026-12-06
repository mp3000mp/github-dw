# Backlog

Work items noted for later: one file per ticket, named `YYYY-MM-DD-topic.md` (creation date), and listed below.

A finished or abandoned ticket is deleted (git keeps the history). Before deleting it, offer the user to move into `.claude/decisions/` its choices and rejected alternatives (finished), or why it was abandoned: a rejected approach is a decision, and once the file is gone nobody reads it again.

## Ticket skeleton

```markdown
# Title

**Status**: idea | ready | in progress · **Created**: YYYY-MM-DD

## Problem
What is wrong or missing today, and why it matters.

## Proposal
The intended solution. Alternatives considered and why they were rejected.

## Impact
Parts and files touched, migration of existing data, risks.

## Open questions
What still has to be decided (remove the section when there is none).
```

Keep it as short as the topic allows: an `idea` can stop at Problem; a `ready` ticket has no open question left.

## Tickets

- [2026-12-05-check-gorm-doctrine-schema.md](2026-12-05-check-gorm-doctrine-schema.md): check in CI that the Doctrine entities match the GORM `dw_*` schema
