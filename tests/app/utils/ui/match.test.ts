import { describe, expect, it } from 'vitest'
import { nameScore } from '../../../../app/utils/ui/match'

describe('nameScore', () => {
  it.each([
    ['ci-components', 'ci-components', 0],
    ['ci-components', 'ci-', 1],
    ['ci-components', 'comp', 2],
    ['ci-components', 'pon', 3],
    ['ci-components', 'cicomp', 4],
    ['ci-components', 'ci comp', 2],
    ['CI-Components', 'cic', 4],
    ['ci-components', 'xyz', null],
  ])('scores %s against %s as %s', (name, query, expected) => {
    expect(nameScore(name, query)).toBe(expected)
  })
})
