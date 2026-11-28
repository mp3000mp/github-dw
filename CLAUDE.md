# CLAUDE.md

Guidance for Claude Code in this repo. Human documentation lives in `README.md`, `CONTRIBUTING.md`, `deployment/README.md`, `dw/README.md` and `frontend/README.md`; it is not duplicated here.

## Project memory

At task start, read the indexes `.claude/decisions/README.md` and `.claude/wiki/README.md`, then only the relevant pages. Write only when the user asks or after something significant (rules in each folder's README). Where does a piece of information go?

1. Needed for every task? → this `CLAUDE.md`
2. Work for later? → a ticket in `backlog/` (rules and skeleton in `backlog/README.md`)
3. A choice made with the user, and its why? → `.claude/decisions/` (never change one without asking)
4. A pitfall or non-obvious fact? → `.claude/wiki/` (fix it yourself when it turns wrong)
5. Readable in the code or in git? → nowhere. When in doubt: nowhere.

## Overview

Finds GitHub projects by the dependencies they use: a Go crawler fills a datawarehouse from the GitHub API, a Symfony API and a Vue app let users search it.

| Folder | Content |
|---|---|
| `dw/` | Go 1.24 crawler (GORM, MariaDB): search repos by dependency file, fetch details, parse dependencies |
| `backend/` | Symfony 7.4 API, PHP 8.5, Doctrine ORM, MariaDB |
| `frontend/` | Vue 3 + TypeScript, Vite, Pinia, Vitest (Node: see `frontend/.nvmrc`) |
| `deployment/` | `docker/` = dev env (MariaDB dev + test, Adminer, backend Apache/PHP, Go containers); `ansible/` = prod deployment |

`todo.txt` (gitignored) is the user's personal notepad: not a spec, don't edit it.

## Commands

### Docker dev env

Everything server-side runs from `deployment/docker` (needs `deployment/docker/.env` from `.env.example`, and `dw/.env` from `dw/.env.example` for the crawler).

### dw (Go)

```bash
docker compose run --rm dw_test                     # go test -race -count=1 with coverage
docker compose run --rm dw_lint                     # golangci-lint v1.64.8 (config: dw/.golangci.yml)
docker compose run --rm dw go run main.go migrate   # GORM AutoMigrate of the dw_* tables + seed package types
docker compose run --rm dw go run main.go           # run the crawler (needs a real GitHub token)
```

Tests have no external dependency: GitHub API and DB are mocked.

### Backend

The test DB host `mariadb_test` only resolves inside the Docker network, so run PHP in the `backend` container:

```bash
docker compose exec backend composer tu      # PHPUnit (tuc = HTML coverage)
docker compose exec backend composer csd     # PHP CS Fixer dry-run; `cs` to fix
docker compose exec backend composer ps      # PHPStan (level 6, needs the dev container cache: bin/console cache:warmup)
docker compose exec backend bin/console doctrine:migrations:migrate -n -e test
docker compose exec backend bin/console doctrine:schema:update --complete --force -n -e test   # creates the dw_* tables in the test DB
```

### Frontend

```bash
cd frontend
npm run dev
npm run type-check      # vue-tsc: the only real type check (Vite/Vitest just strip types)
npm run format:check    # prettier; `format` writes
npm run lint            # eslint --fix
npm run lint:style      # stylelint
npm run test:cov        # vitest run with coverage; `test:unit` = watch mode
npm run build           # type-check + vite build
```

### Related tests

Don't run the whole suite while working, nor to say you're done: run the tests related to what changed, CI runs everything. If no related test is found, too bad, CI is there.
- **Backend**: `src/X/Foo.php` is tested by `tests/X/FooTest.php` → `docker compose exec backend bin/phpunit tests/X/FooTest.php`. Shared base classes are named `*TestCase.php` so they don't look like tests of a source file.
- **dw (Go)**: tests are `*_test.go` next to the code, so run the changed packages only: `docker compose run --rm dw_test go test -race -count=1 ./parser/...` (one path per changed package).
- **Frontend**: `src/x/Foo.vue` is tested by `src/x/__tests__/Foo.vue.test.ts`, `src/x/foo.ts` by `src/x/__tests__/foo.test.ts`; Vitest finds the related tests through the import graph: `npx vitest related <changed files> --run`.

### Before saying a change is done

On the touched part: the static checks CI runs, plus the related tests above.
- **dw**: `dw_lint`, related packages' tests
- **Backend**: `composer csd`, `composer ps`, migrations + schema update in test env if the schema changed, related tests
- **Frontend**: `npm run format:check`, `npm run lint:check`, `npm run lint:style`, `npm run type-check`, related tests

## Architecture: what is not obvious

- **Two owners for one database.** The `dw_*` tables belong to the Go crawler: their schema is the GORM models in `dw/model/model.go`, applied by `main.go migrate` (AutoMigrate). The backend maps the same tables as Doctrine entities (`backend/src/Entity`, `#[ORM\Table(name: 'dw_…')]`) but its migrations ignore them (`schema_filter: ~^(?!dw_)~` in `config/packages/doctrine.yaml`); Doctrine migrations only cover backend-owned tables (`user`, `messenger_messages`). **Changing a `dw_*` column means updating both the GORM model and the Doctrine entity.**
- `dw/model/migrations/*.sql` are old hand-written SQL scripts, not run by any code.
- GitHub API rate limits drive the crawler's design (search quota, 1 000-results cap worked around by iterating on file size, hardcoded 1 h wait after a 429): see `dw/README.md` before touching `dw/query` or `dw/worker`.
- `errcheck` is disabled in golangci-lint on purpose: GORM calls leave errors unchecked in this codebase.
- Frontend: one Pinia store per domain in `stores/`, API calls go through `helpers/apiRegistry.ts` (`ApiClient` instances registered in `main.ts`); tests live in `__tests__/` folders next to the code (see Related tests).

## Working conventions

- Commit messages follow Conventional Commits (`feat:`, `fix:`, `perf:`, `chore:`, `refactor:`, `docs:`, `security:`).
- **One concern per commit**: never bundle unrelated changes (a feature, a dependency upgrade and a deployment tweak are three commits). Memory and backlog updates go with the change they relate to.
- Never push: it is denied in `.claude/settings.json`, the user pushes.
- Write code in the style of the neighbouring code (PHP: `declare(strict_types=1)` in new files, Doctrine/Serializer attributes; Go: gofmt, existing package layout).
