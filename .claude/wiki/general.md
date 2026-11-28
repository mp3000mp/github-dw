# Wiki: general

## Environment

- `mariadb_test` (test DB host in `backend/.env.test`) only resolves inside the Docker network: run backend tests in the `backend` container. CI gets around it with an `/etc/hosts` entry.
- PHPStan reads the dev container XML (`var/cache/dev/App_KernelDevDebugContainer.xml`): warm the dev cache first if it is missing or stale (CI runs `cache:warmup --env=dev`).
- The test DB needs both steps: Doctrine migrations (backend tables) **and** `doctrine:schema:update --complete --force -e test` (creates the `dw_*` tables from the entities).

## Frontend
