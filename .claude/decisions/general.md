# Decisions: general

Newest first. Seeded on 2026-11-28 from git history and code comments only.

- **2026-12-01**: Claude Code auto memory disabled (`autoMemoryEnabled: false` in `.claude/settings.json`), so that all memory goes through `.claude/decisions/` and `.claude/wiki/`: versioned, reviewed with the code and shared, whereas the auto memory stays local to one machine, unseen by others. Don't re-enable it: a JSON file can't carry this why.
- **2026-10-26** (`6735f89`): in prod the backend container sits behind the host Apache reverse proxy (reached through the Docker bridge network), so Symfony trusts `private_ranges` as proxies and the `X-Forwarded-*` headers (`when@prod` in `framework.yaml`). Same commit raised the PHP floor to 8.5.
- **2026-04-27** (`cbc9c06`): golangci-lint `errcheck` disabled on purpose, because GORM calls intentionally leave errors unchecked in this codebase (`dw/.golangci.yml`). Don't "fix" it by re-enabling the linter without handling those calls.
- **2022-07-21** (`5ec3e73`): the `dw_*` tables are owned by the Go crawler (GORM AutoMigrate); Doctrine maps them but its migrations skip them (`schema_filter: ~^(?!dw_)~`). Consequence: a column change must be made in both the GORM model and the Doctrine entity (e.g. `05b017c`).
