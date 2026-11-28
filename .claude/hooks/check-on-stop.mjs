// Stop: before Claude hands back, check what changed since HEAD, part by part
// (see checks.mjs): static checks on the changed files and only the related tests.
// The full suites run in CI. Runs only when the working tree changed since the last
// green run. On failure, exit 2 sends the errors back to Claude; after MAX_RETRIES
// failed attempts in a row it gives up and tells the user, to avoid an endless loop.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parts } from './checks.mjs'
import { filesOf, root, run } from './lib.mjs'

const MAX_RETRIES = 3
const input = JSON.parse(readFileSync(0, 'utf8'))

const git = (...args) => run({ cmd: 'git', args }).output
const lines = (s) => s.split('\n').filter(Boolean)

// Changed files vs HEAD (staged or not, deletions excluded) + untracked files
const untracked = lines(git('ls-files', '--others', '--exclude-standard'))
const changed = [...new Set([...lines(git('diff', 'HEAD', '--name-only', '--diff-filter=d')), ...untracked])].filter(
  (f) => existsSync(join(root, f)),
)
if (changed.length === 0) process.exit(0)

// Fingerprint of the working tree: tracked changes + untracked files
const hash = createHash('sha1').update(git('diff', 'HEAD', '--binary'))
for (const f of untracked) hash.update(f).update(readFileSync(join(root, f)))
const fingerprint = hash.digest('hex')

const stateFile = join(tmpdir(), `claude-check-${createHash('sha1').update(root).digest('hex').slice(0, 12)}.json`)
let state = {}
try {
  state = JSON.parse(readFileSync(stateFile, 'utf8'))
} catch {}
const save = () => writeFileSync(stateFile, JSON.stringify(state))

// Already green on this exact tree
if (state.lastGreen === fingerprint) process.exit(0)

// stop_hook_active = Claude is already continuing because of this hook
state.retries = input.stop_hook_active ? (state.retries ?? 0) + 1 : 0

const failures = []
const skipped = []
for (const part of parts) {
  const files = filesOf(part, changed)
  if (files.length === 0) continue
  const reason = part.unavailable?.()
  if (reason) {
    skipped.push(`${part.name}: ${reason}`)
    continue
  }
  for (const step of part.check(files)) {
    // a step whose prerequisite is missing (e.g. the test database) is reported, not run
    if (step.skip) {
      skipped.push(`${part.name}: ${step.label} (${step.skip})`)
      continue
    }
    const res = run(step)
    if (!res.ok) failures.push(`### ${part.name}: ${step.label}\n${res.output.split('\n').slice(-60).join('\n')}`)
  }
}

if (failures.length > 0) {
  save()
  if (state.retries >= MAX_RETRIES) {
    console.log(JSON.stringify({ systemMessage: `Checks on changed files still fail after ${MAX_RETRIES} attempts, handing back.` }))
    process.exit(0)
  }
  const notRun = skipped.length > 0 ? `\n\nNot run (tell the user): ${skipped.join('; ')}` : ''
  console.error(`Checks on changed files failed. Fix them before handing back:\n\n${failures.join('\n\n')}${notRun}`)
  process.exit(2)
}

// Green. A skipped part or step means the tree is not fully checked: don't remember it as green.
if (skipped.length > 0) {
  save()
  console.log(JSON.stringify({ systemMessage: `Checks skipped (not verified): ${skipped.join('; ')}` }))
  process.exit(0)
}
state.lastGreen = fingerprint
save()
