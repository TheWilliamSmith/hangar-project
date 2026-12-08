import { describe, expect, it } from 'vitest'
import { changesOf, nextTask, noteExcerpt, syncSummary } from '../../../../../app/utils/project/details/resume'
import type { ProjectChanges } from '../../../../../shared/types/changes'

const changes: ProjectChanges = {
  projectId: 'api',
  branch: 'main',
  upstream: 'origin/main',
  files: [],
  fileCount: 0,
  unpushed: [],
  unpushedCount: 2,
  behind: 1,
}

describe('resume utils', () => {
  it('finds the first open task of the notes', () => {
    expect(nextTask('# Plan\n- [x] setup\n- [ ] write the **resume card**\n* [ ] later')).toBe('write the **resume card**')
    expect(nextTask('just text')).toBeNull()
  })

  it('takes the first readable line of the notes', () => {
    expect(noteExcerpt('\n## Ideas  \n> try `vitest`')).toBe('Ideas')
    expect(noteExcerpt('   ')).toBeNull()
  })

  it('finds the changes of a project and sums up its sync state', () => {
    expect(changesOf([changes], 'api')).toBe(changes)
    expect(changesOf([changes], 'web')).toBeNull()
    expect(syncSummary(changes)).toBe('2 to push · 1 behind')
    expect(syncSummary({ ...changes, unpushedCount: 0, behind: 0, upstream: null })).toBe('not pushed yet')
    expect(syncSummary({ ...changes, unpushedCount: 0, behind: 0 })).toBeNull()
    expect(syncSummary(null)).toBeNull()
  })
})
