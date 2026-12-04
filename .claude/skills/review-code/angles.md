# Review angles — github-dw

The project-specific part of `/review-plan` and `/review-code`; the procedure is in
[`consolidate.md`](consolidate.md). Tell each reviewer which README (`dw/`, `frontend/`,
`deployment/`) covers the subject.

## Plan

1. **Product and consistency**: is Today described as the code really does it? Does the target
   contradict a decision or a backlog ticket? What does a user searching for projects see, and does
   the data the crawler already collected still mean the same?
2. **Architecture and data**: the `dw_*` tables have two owners: a column change touches both the
   GORM model (`dw/model/model.go`) and the Doctrine entity, and Doctrine migrations must not cover
   them. GitHub API quotas and the 1 000-results cap (`dw/README.md`); data already in the
   datawarehouse (backfill or recrawl?); API contract between backend and frontend; reuse of what
   exists.
3. **Simplicity and tests**: is there a simpler way? What is missing (a case, an error path, a
   quota hit mid-run)? Does the test plan prove each behaviour, at the right level? Where does the
   scope creep?

## Code

1. **Correctness**: bugs, edge cases, error paths (GitHub errors, 429, pagination), races in the Go
   workers (`go test -race`), GORM errors silently ignored where they matter, data already in the
   tables, behaviour that differs from the plan.
2. **Security and conventions**: access control and input validation on the API, secrets (GitHub
   token); both models of a `dw_*` table updated together; `CLAUDE.md` conventions, the decisions,
   duplication with existing code.
3. **Tests**: does each behaviour change have a test that would fail without it? Are the changed
   lines covered by the related tests (`.claude/scripts/php-coverage.sh` for PHP, `go test
   -coverprofile` for dw, `vitest related --coverage` for the frontend)?
