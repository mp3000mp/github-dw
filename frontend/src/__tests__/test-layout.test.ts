// @vitest-environment node
import { existsSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

/**
 * Guard rail on the test layout: `src/x/__tests__/Foo.vue.test.ts` tests `src/x/Foo.vue` and
 * `src/x/__tests__/foo.test.ts` tests `src/x/foo.ts`, which is how the related tests of a change
 * are found. A test elsewhere, or with no matching file, is misplaced or misnamed, unless it tests
 * something that is not one file and is listed in NOT_A_FILE.
 */

const SRC = fileURLToPath(new URL('..', import.meta.url))

/** Tests of something other than one file of src/, relative to src/. */
const NOT_A_FILE = [
  '__tests__/test-layout.test.ts' // the test layout itself
]

function misplacedTests(): string[] {
  return readdirSync(SRC, { recursive: true, encoding: 'utf8' })
    .map((path) => path.split('\\').join('/'))
    .filter((path) => /\.(test|spec)\.[cm]?[jt]sx?$/.test(path) && !NOT_A_FILE.includes(path))
    .filter((path) => {
      const match = /^(?:(.*)\/)?__tests__\/([^/]+)\.test\.ts$/.exec(path)
      if (!match) {
        return true
      }
      const source = `${match[1] ? `${match[1]}/` : ''}${match[2]}`
      return !existsSync(`${SRC}${source}`) && !existsSync(`${SRC}${source}.ts`)
    })
    .sort()
}

describe('test layout', () => {
  it('puts every test in __tests__ next to the file it tests, named after it', () => {
    expect(misplacedTests()).toEqual([])
  })
})
