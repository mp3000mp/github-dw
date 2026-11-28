// PostToolUse (Edit|Write): format / lint-fix only the file Claude just touched,
// with the part's own tools (see checks.mjs). Never blocks: whatever is left is
// caught by the Stop hook.
import { readFileSync } from 'node:fs'
import { relative } from 'node:path'
import { parts } from './checks.mjs'
import { filesOf, root, run } from './lib.mjs'

const file = JSON.parse(readFileSync(0, 'utf8')).tool_input?.file_path
if (!file) process.exit(0)
const rel = relative(root, file)
if (rel.startsWith('..')) process.exit(0)

for (const part of parts) {
  const [inPart] = filesOf(part, [rel])
  if (inPart === undefined || !part.format) continue
  if (part.unavailable?.()) continue
  for (const step of part.format(inPart)) run(step)
}
