import { execFileSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'

describe('Prisma migrations', () => {
  it('match the Prisma schema', () => {
    expect(() =>
      execFileSync(
        'node_modules/.bin/prisma',
        ['migrate', 'diff', '--from-migrations', 'prisma/migrations', '--to-schema', 'prisma/schema.prisma', '--exit-code'],
        { stdio: 'pipe' },
      ),
    ).not.toThrow()
  })
})
