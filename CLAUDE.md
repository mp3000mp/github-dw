# CLAUDE.md

Guidance for Claude Code in this repo. Human documentation lives in `README.md`, `CONTRIBUTING.md`, `deployment/README.md`, `dw/README.md` and `frontend/README.md`; it is not duplicated here.

## Project memory

- At task start, read the indexes `.claude/decisions/README.md` and `.claude/wiki/README.md`, then only the relevant pages: they keep the why and the traps the code doesn't show, and each index line says when to read its page so you open only what's relevant.
- Write to the memory only when the user asks or after something significant (rules in each folder's README): a short, accurate memory beats an exhaustive log.

Where does a piece of information go?

1. Needed for every task? → this `CLAUDE.md`
2. Work for later? → a ticket in `backlog/` (rules and skeleton in `backlog/README.md`)
3. A choice made with the user, and its why? → `.claude/decisions/` (never change one without asking)
4. A pitfall or non-obvious fact? → `.claude/wiki/` (fix it yourself when it turns wrong)
5. Readable in the code or in git? → nowhere. When in doubt: nowhere.

Write every rule (here or in the memory) as one bullet in the imperative, followed by its *why* and, when there is one, the trap it avoids: `- Run PHP commands as uid 1000: as root they leave root-owned files in var/ that break the tests.` A rule without its why gets applied to the letter, and "fixed" when it looks odd.

## Overview

Finds GitHub projects by the dependencies they use: a Go crawler fills a datawarehouse from the GitHub API, a Symfony API and a Vue app let users search it.

| Folder | Content |
|---|---|
| `dw/` | Go 1.24 crawler (GORM, MariaDB): search repos by dependency file, fetch details, parse dependencies |
| `backend/` | Symfony 7.4 API, PHP 8.5, Doctrine ORM, MariaDB |
| `frontend/` | Vue 3 + TypeScript, Vite, Pinia, Vitest (Node: see `frontend/.nvmrc`) |
| `deployment/` | `docker/` = dev env (MariaDB dev + test, Adminer, backend Apache/PHP, Go containers); `ansible/` = prod deployment |

- Don't edit `todo.txt` (gitignored) or treat it as a spec: it is the user's personal notepad.

## Commands

### Docker dev env

- Run everything server-side from `deployment/docker`: its `docker-compose.yml` defines the dev services (needs `deployment/docker/.env` from `.env.example`, and `dw/.env` from `dw/.env.example` for the crawler).

### dw (Go)

```bash
docker compose run --rm dw_test                     # go test -race -count=1 with coverage
docker compose run --rm dw_lint                     # golangci-lint v1.64.8 (config: dw/.golangci.yml)
docker compose run --rm dw go run main.go migrate   # GORM AutoMigrate of the dw_* tables + seed package types
docker compose run --rm dw go run main.go           # run the crawler (needs a real GitHub token)
```

Tests have no external dependency: GitHub API and DB are mocked.

### Backend

- Run PHP in the `backend` container: the host may have no PHP, or an older one than the `>=8.5` required, which gives false errors; and the test DB host `mariadb_test` only resolves inside the Docker network.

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

- Don't run the whole suite while working, nor to say you're done: run the tests related to what changed, CI runs everything. If no related test is found, too bad, CI is there.
- **Backend**: `src/X/Foo.php` is tested by `tests/X/FooTest.php` → `docker compose exec backend bin/phpunit tests/X/FooTest.php`. Shared base classes are named `*TestCase.php` so they don't look like tests of a source file.
- **dw (Go)**: tests are `*_test.go` next to the code, so run the changed packages only: `docker compose run --rm dw_test go test -race -count=1 ./parser/...` (one path per changed package).
- **Frontend**: `src/x/Foo.vue` is tested by `src/x/__tests__/Foo.vue.test.ts`, `src/x/foo.ts` by `src/x/__tests__/foo.test.ts`; Vitest finds the related tests through the import graph: `npx vitest related <changed files> --run`.

### Writing tests

- Reproduce a bug with a failing test before fixing it: a fix for a problem you never saw fail cannot be verified.
- Revert-verify every new test: put the old code back for a moment and check that the test fails, with the expected error and not another one. A test that also passes on the old code protects existing behaviour, it does not prove the fix. Restore the fix and check `git diff` before going on.
- When a fix has several parts, revert each one on its own: each part needs a test that fails without it.
- Add or adapt tests with every behaviour change: untested code is code CI cannot protect.
- Check that the lines you added or changed are covered by the related tests, comparing the uncovered lines with `git diff`: they are what makes the overall coverage drop, and this needs no full run. Only the related tests count, so a file mostly tested elsewhere looks less covered than it is. CI prints the overall coverage (`composer tuci`, `npm run test:cov` and `go test -coverprofile`, compared by Codecov).
  - Backend: `.claude/scripts/php-coverage.sh backend/src/X/Foo.php` (from the repo root).
  - Frontend: `npx vitest related <files> --run --coverage --coverage.include=<file> --coverage.reporter=text`, one `--coverage.include` per file (a list after the `=` would be taken as test filters).
  - dw: `go test -count=1 -coverprofile=/tmp/dw.cover ./<pkg>/` from `dw/` (one path per changed package), then `grep ' 0$' /tmp/dw.cover` lists the uncovered blocks (`file:startLine.col,endLine.col statements 0`).

### Before saying a change is done

- Make the static checks CI runs and the related tests above pass on the touched part: CI runs the same checks on every PR and push to `main` (`.github/workflows/`), and all must pass (`CONTRIBUTING.md`).
- **dw**: `dw_lint`, related packages' tests
- **Backend**: `composer csd`, `composer ps`, migrations + schema update in test env if the schema changed, related tests
- **Frontend**: `npm run format:check`, `npm run lint:check`, `npm run lint:style`, `npm run type-check`, related tests

### Hooks (`.claude/settings.json`, details in `.claude/hooks/checks.mjs`)

- After each Edit/Write, the touched file is fixed: prettier (frontend `src/`) and eslint `--fix` (frontend), PHP CS Fixer (backend, if the container runs), gofmt (dw).
- On Stop, if the working tree changed since the last green run: the checks above, part by part, on the changed files (dw: `gofmt -l` on the changed files, `go vet` and `go test -race` of the changed packages, on the host; `dw_lint` stays manual). A failure is sent back to you to fix (3 attempts max). If the `backend` container is not running, the backend part is skipped and the user is warned: say so in your summary too, nothing was checked on the PHP side.
- Let the Stop hook run these checks when you finish: run them yourself only to iterate, or when the hook skipped a step or hooks are off. Run by hand just before finishing, they run twice.

## Architecture: what is not obvious

- **Two owners for one database.** The `dw_*` tables belong to the Go crawler: their schema is the GORM models in `dw/model/model.go`, applied by `main.go migrate` (AutoMigrate). The backend maps the same tables as Doctrine entities (`backend/src/Entity`, `#[ORM\Table(name: 'dw_…')]`) but its migrations ignore them (`schema_filter: ~^(?!dw_)~` in `config/packages/doctrine.yaml`); Doctrine migrations only cover backend-owned tables (`user`, `messenger_messages`). **Changing a `dw_*` column means updating both the GORM model and the Doctrine entity.**
- `dw/model/migrations/*.sql` are old hand-written SQL scripts, not run by any code.
- GitHub API rate limits drive the crawler's design (search quota, 1 000-results cap worked around by iterating on file size, hardcoded 1 h wait after a 429): see `dw/README.md` before touching `dw/query` or `dw/worker`.
- Keep `errcheck` disabled in golangci-lint: GORM calls leave errors unchecked on purpose in this codebase, so don't re-enable it without handling those calls (`.claude/decisions/general.md`).
- Frontend: one Pinia store per domain in `stores/` (a component finds its state by the domain name, and each piece of data has a single owner, so two stores never hold diverging copies), API calls go through `helpers/apiRegistry.ts` (`ApiClient` instances registered in `main.ts`); tests live in `__tests__/` folders next to the code (see Related tests).
- Follow `frontend/STYLEGUIDE.md` for any new page or style: colours come from `_vars.scss`, never a hex value, so the palette stays changeable in one place.

## Big changes

- Treat a change as big when it changes a `dw_*` table or another schema, an API contract or what the crawler queries from GitHub, adds a domain, or spans two of `dw/`, `backend/` and `frontend/`; the user can force it or skip it in a word. Just do the rest (fixes, small features): on a small diff a review cycle costs more than it catches.
- For a big change, write the plan in `.claude/plans/<topic>.md` with the current vs target behaviour when it is not trivial: the user validates a change of behaviour, not only code, and that is where regressions hide.
- Run `/review-plan` on your own once the plan is written and wait for the user to settle it; run `/review-code` on your own once the code is done: three reviewers with separate angles catch what one pass anchored on its own plan misses.
- Treat the plan as a working file, not memory: `/review-code` moves out of it what must last, then deletes it, otherwise it drifts from the code.

## Working conventions

- Commit messages follow Conventional Commits (`feat:`, `fix:`, `perf:`, `chore:`, `refactor:`, `docs:`, `security:`). The type of each commit reads at a glance in `git log`.
- **One feature or fix per commit**, including what it needs to land: config, fixes required to make it pass, docs, memory and backlog updates. Split only what is unrelated (a dependency upgrade next to a feature, a drive-by refactor). Reading how a feature was built should not mean jumping between 15 commits.
- **No AI attribution**: no `Co-Authored-By` trailer and no authorship credit to Claude, Anthropic or any other AI tool in code, commit messages, pull request titles and bodies, or comments. The git history is not an advertising space. Documenting the tooling (`CLAUDE.md`, `.claude/`, a README section on working with Claude Code) is not credit: keep it.
- Commit a big change yourself once the user has settled the `/review-code` report and done the checks by hand: they reviewed it through that report. Anything else, commit only when the user asks: without a review cycle, they review the working tree before anything enters the history.
- If signing fails, stop and ask the user to unlock their GPG key; never bypass signing (`--no-gpg-sign`, `-c commit.gpgsign=false`): unsigned commits would enter the history.
- Never push: it is denied in `.claude/settings.json`, the user pushes. The user reviews before publishing.
- Code conventions not enforced by a tool: Serializer mapping is attributes, not YAML/XML files (Doctrine mapping already is: ORM 3 has no annotations and `doctrine.yaml` reads attributes); Go keeps the existing package layout (`declare(strict_types=1)` is enforced by PHP CS Fixer, gofmt by the hook and CI).
