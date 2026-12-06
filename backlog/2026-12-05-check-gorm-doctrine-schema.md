# Check in CI that the Doctrine mapping matches the GORM schema

**Status**: idea · **Created**: 2026-12-05

## Problem
The `dw_*` tables are defined twice: by the GORM models (`dw/model/model.go`, the real schema, applied by `main.go migrate`) and by the Doctrine entities (`backend/src/Entity`). Nothing checks that they agree: backend CI builds the test DB from the Doctrine entities (`doctrine:schema:update --force`), so the backend tests run on a schema prod never has, and a drift only shows in prod.

Reading two entities already shows drifts:

| Column | GORM | Doctrine |
|---|---|---|
| `version_min_major`… (6 columns) | `smallint unsigned` | signed `smallint` |
| `main_language` | nullable, no default | `NOT NULL DEFAULT ''` |
| indexes (`name`, `version_*`, composite uniques) | named `idx_dw_…` | `IDX_<hash>` or missing |
| FULLTEXT (`description`, `package.name`) | `class:FULLTEXT` | not declared (`flags: ['fulltext']`) |
| foreign keys | `OnDelete:CASCADE` | no `onDelete` |

## Proposal
1. Measure the drift: on an empty DB, `go run main.go migrate`, then `bin/console doctrine:schema:update --dump-sql -e test` lists what Doctrine would change (with `schema_filter` lifted for the `dw_` tables, otherwise they are ignored).
2. Align the 7 `dw_*` entities with GORM; for each real choice (signed, nullable, default), check what the prod schema has.
3. Backend CI: set up Go, create the `dw_*` tables with `main.go migrate` instead of `schema:update --force` (its `DATABASE_URL` uses the Go DSN format `user:pass@tcp(host:3306)/db?parseTime=true`), then `doctrine:schema:validate`.

Rejected: `doctrine:schema:validate` right after the current `schema:update --force` (as done in auto-entreprise): the DB is built from the mapping, so it always passes here.

## Impact
Big change (CLAUDE.md criteria: `dw_*` schema, spans `dw/` and `backend/`): plan + `/review-plan`. Backend tests would run on the GORM schema: some may break. Estimate: ~20 CI lines, a few hours to half a day of alignment.

## Open questions
- Does `doctrine:schema:validate` honour `schema_filter: ~^(?!dw_)~`? If it does, the `dw_*` tables are skipped and the check needs another filter in test env.
