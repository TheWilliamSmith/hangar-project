import { mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime'
import { describe, expect, it, vi } from 'vitest'
import ProjectResumeSection from '../../../../../app/components/project/details/ProjectResumeSection.vue'
import type { ChangesSnapshot } from '../../../../../shared/types/changes'
import { project } from '../../../fixtures'

const snapshot: ChangesSnapshot = {
  checkedAt: new Date().toISOString(),
  changes: [{
    projectId: 'api',
    branch: 'feat/resume',
    upstream: 'origin/feat/resume',
    files: ['a.ts', 'b.ts', 'c.ts', 'd.ts', 'e.ts'].map(path => ({ path, status: 'modified' as const, staged: false })),
    fileCount: 6,
    unpushed: [],
    unpushedCount: 2,
    behind: 0,
  }, {
    projectId: 'web',
    branch: 'main',
    upstream: 'origin/main',
    files: [],
    fileCount: 0,
    unpushed: [],
    unpushedCount: 0,
    behind: 0,
  }],
}

registerEndpoint('/api/changes', { method: 'GET', handler: () => snapshot })

const now = new Date('2026-12-08T12:00:00.000Z')
const git = { branches: ['main'], branchCount: 1, lastActivity: { message: 'feat: resume card', date: '2026-12-08T10:00:00.000Z' } }

function mount(notes: string, id = 'api') {
  return mountSuspended(ProjectResumeSection, {
    props: { project: project({ id, notes, lastOpenedAt: null }), branch: 'main', git, now },
  })
}

describe('ProjectResumeSection', () => {
  it('shows the branch, the work in progress and the next task', async () => {
    const wrapper = await mount('- [x] done\n- [ ] ship the resume card')
    await vi.waitFor(() => expect(wrapper.findAll('[data-testid="resume-file"]')).toHaveLength(4))

    expect(wrapper.text()).toContain('feat/resume')
    expect(wrapper.find('[data-testid="resume-sync"]').text()).toBe('2 to push')
    expect(wrapper.text()).toContain('6 uncommitted files')
    expect(wrapper.text()).toContain('and 2 more')
    expect(wrapper.text()).toContain('feat: resume card')
    expect(wrapper.text()).toContain('Never from Hangar')
    expect(wrapper.find('[data-testid="resume-task"]').text()).toContain('ship the resume card')
  })

  it('says the tree is clean, shows the note and opens VS Code', async () => {
    const clean = await mount('## Ideas\nmore', 'web')

    await vi.waitFor(() => expect(clean.text()).toContain('Working tree clean'))
    expect(clean.find('[data-testid="resume-note"]').text()).toBe('Ideas')

    await clean.find('[data-testid="resume-open"]').trigger('click')
    expect(clean.emitted('open')).toHaveLength(1)
  })
})
