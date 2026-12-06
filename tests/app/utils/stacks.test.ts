import { describe, expect, it } from 'vitest'
import { STACK_IDS } from '../../../shared/types/stack'
import { primaryStack, STACK_META, stackLabels } from '../../../app/utils/stacks'

describe('stacks', () => {
  it('describes every stack with a label and a hex color', () => {
    for (const id of STACK_IDS) {
      expect(STACK_META[id].label).not.toBe('')
      expect(STACK_META[id].color).toMatch(/^#[0-9a-f]{6}$/)
      expect(STACK_META[id].icon).toMatch(/^M/)
    }
  })

  it('takes the first detected stack as the primary one', () => {
    expect(primaryStack(['nuxt', 'node'])).toBe('nuxt')
    expect(primaryStack([])).toBeNull()
  })

  it('maps ids to labels in order', () => {
    expect(stackLabels(['nuxt', 'node', 'docker', 'dotnet'])).toEqual(['Nuxt', 'Node', 'Docker', '.NET'])
  })
})
