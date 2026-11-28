// What the hooks run, per part of the repo (engine: lib.mjs, format-on-edit.mjs, check-on-stop.mjs).
// format(file): on each Edit/Write. check(files): on Stop, changed files only, relative to `dir`.
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { bin, ext, root, run } from './lib.mjs'

const LINTABLE = ['.ts', '.vue', '.js', '.mjs']

const DC = ['compose', '-f', 'deployment/docker/docker-compose.yml']
const inBackend = (label, ...args) => ({ label, cmd: 'docker', args: [...DC, 'exec', '-T', 'backend', ...args] })

// services running in the dev stack, asked once
let services
const running = (service) => {
  if (services === undefined) {
    const res = run({ cmd: 'docker', args: [...DC, 'ps', '--status', 'running', '--services'] })
    services = res.ok ? res.output.split('\n') : []
  }
  return services.includes(service)
}
const backendUnavailable = () => (running('backend') ? null : 'backend container not running (deployment/docker: docker compose up -d)')
// steps that hit the test database are reported as not run, instead of failing on a connection error
const needsTestDb = (step) => (running('mariadb_test') ? step : { ...step, skip: 'mariadb_test container not running' })

// src/X/Foo.php -> tests/X/FooTest.php ; a changed *Test.php runs itself
const relatedPhpTests = (files) => {
  const tests = new Set()
  for (const f of files.filter((f) => f.endsWith('.php'))) {
    if (f.startsWith('tests/') && f.endsWith('Test.php')) tests.add(f)
    if (f.startsWith('src/')) {
      const t = `tests/${f.slice(4, -4)}Test.php`
      if (existsSync(join(root, 'backend', t))) tests.add(t)
    }
  }
  return [...tests]
}

// tests/X/FooTest.php -> /^App\\Tests\\X\\FooTest::/ (PHPUnit only takes one path, so filter by class)
const phpunitFilter = (tests) =>
  `/^(${tests.map((t) => `App\\Tests\\${t.slice(6, -4).replaceAll('/', '\\')}`.replaceAll('\\', '\\\\')).join('|')})::/`

export const parts = [
  {
    name: 'backend',
    dir: 'backend',
    unavailable: backendUnavailable,
    format: (f) => (f.endsWith('.php') ? [inBackend('php-cs-fixer', 'vendor/bin/php-cs-fixer', 'fix', '--config=.php-cs-fixer.dist.php', '--allow-risky=yes', '--path-mode=intersection', f)] : []),
    check: (files) => {
      const php = files.filter((f) => f.endsWith('.php'))
      const analysed = php.filter((f) => f.startsWith('src/') || f.startsWith('tests/'))
      const tests = relatedPhpTests(files)
      return [
        files.includes('composer.json') && inBackend('composer validate', 'composer', 'validate', '--strict'),
        php.length && inBackend('php-cs-fixer', 'vendor/bin/php-cs-fixer', 'fix', '--config=.php-cs-fixer.dist.php', '--dry-run', '--diff', '--allow-risky=yes', '--path-mode=intersection', ...php),
        analysed.length && inBackend('phpstan', 'php', '-d', 'memory_limit=2G', 'vendor/bin/phpstan', 'analyse', '-c', 'phpstan.dist.neon', '--no-progress', ...analysed),
        files.some((f) => f.startsWith('migrations/')) && needsTestDb(inBackend('migrations (test)', 'bin/console', 'doctrine:migrations:migrate', '-n', '-e', 'test')),
        // CI also forces the schema after the migrations
        files.some((f) => f.startsWith('migrations/')) && needsTestDb(inBackend('schema update (test)', 'bin/console', 'doctrine:schema:update', '--complete', '--force', '-n', '-e', 'test')),
        // the test env has no debug: routes and services are not recompiled on their own
        tests.length && files.some((f) => /^(config|src)\//.test(f)) && inBackend('cache:clear (test)', 'bin/console', 'cache:clear', '-e', 'test'),
        // one PHPUnit run for all related tests (one run per file would reboot everything each time)
        tests.length && needsTestDb(inBackend(`phpunit (${tests.length} related test classes)`, 'bin/phpunit', '--filter', phpunitFilter(tests))),
      ].filter(Boolean)
    },
  },
  {
    name: 'frontend',
    dir: 'frontend',
    format: (f) => [
      // prettier is only enforced on src/ (`format:check`)
      f.startsWith('src/') && { label: 'prettier', cmd: bin('frontend', 'prettier'), args: ['--write', '--ignore-unknown', f], cwd: 'frontend' },
      LINTABLE.includes(ext(f)) && { label: 'eslint --fix', cmd: bin('frontend', 'eslint'), args: ['--fix', f], cwd: 'frontend' },
    ].filter(Boolean),
    check: (files) => {
      const src = files.filter((f) => f.startsWith('src/'))
      const lint = files.filter((f) => LINTABLE.includes(ext(f)))
      const style = src.filter((f) => ['.vue', '.scss'].includes(ext(f)))
      const types = lint.length > 0 || files.some((f) => /^(tsconfig.*\.json|package\.json|env\.d\.ts)$/.test(f))
      return [
        src.length && { label: 'prettier', cmd: bin('frontend', 'prettier'), args: ['--check', '--ignore-unknown', ...src], cwd: 'frontend' },
        lint.length && { label: 'eslint', cmd: bin('frontend', 'eslint'), args: lint, cwd: 'frontend' },
        style.length && { label: 'stylelint', cmd: bin('frontend', 'stylelint'), args: style, cwd: 'frontend' },
        // types cross files: always the full type-check
        types && { label: 'type-check', cmd: 'npm', args: ['run', 'type-check'], cwd: 'frontend' },
        src.length && { label: 'related tests', cmd: bin('frontend', 'vitest'), args: ['related', '--run', '--passWithNoTests', ...src], cwd: 'frontend' },
      ].filter(Boolean)
    },
  },
  {
    name: 'dw',
    dir: 'dw',
    format: (f) => (f.endsWith('.go') ? [{ label: 'gofmt', cmd: 'gofmt', args: ['-w', f], cwd: 'dw' }] : []),
    check: (files) => {
      const pkgs = [...new Set(files.filter((f) => f.endsWith('.go') || f === 'go.mod').map((f) => (f.includes('/') ? `./${dirname(f)}` : '.')))]
      const goFiles = files.filter((f) => f.endsWith('.go'))
      return [
        // gofmt -l lists unformatted files but exits 0: fail on any output (as CI does)
        goFiles.length && { label: 'gofmt', cmd: 'sh', args: ['-c', 'out=$(gofmt -l "$@"); [ -z "$out" ] || { echo "$out"; exit 1; }', 'gofmt', ...goFiles], cwd: 'dw' },
        pkgs.length && { label: 'go vet', cmd: 'go', args: ['vet', ...pkgs], cwd: 'dw' },
        pkgs.length && { label: 'go test', cmd: 'go', args: ['test', '-race', '-count=1', ...pkgs], cwd: 'dw' },
      ].filter(Boolean)
    },
  },
]
