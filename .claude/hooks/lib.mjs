// Shared engine of the Claude hooks: the same file in every repo.
// What to run lives in ./checks.mjs (one entry per part of the repo).
import { spawnSync } from 'node:child_process'
import { join } from 'node:path'

export const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd()

/** Run a step { label, cmd, args, cwd? } (cwd relative to the repo root). */
export function run({ cmd, args = [], cwd = '.' }) {
  const res = spawnSync(cmd, args, { cwd: join(root, cwd), encoding: 'utf8' })
  return { ok: res.status === 0, output: `${res.stdout ?? ''}\n${res.stderr ?? ''}${res.error ? `\n${res.error.message}` : ''}`.trim() }
}

/** Local npm binary of a part, e.g. bin('frontend', 'eslint'). */
export const bin = (dir, name) => join(root, dir, 'node_modules', '.bin', name)

/** Files of the given list that belong to a part, relative to the part's dir. */
export function filesOf(part, files) {
  if (part.dir === '.') return files
  const prefix = `${part.dir}/`
  return files.filter((f) => f.startsWith(prefix)).map((f) => f.slice(prefix.length))
}

export { extname as ext } from 'node:path'
