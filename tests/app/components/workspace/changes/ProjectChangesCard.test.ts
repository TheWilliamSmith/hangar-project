import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it } from 'vitest'
import ProjectChangesCard from '../../../../../app/components/workspace/changes/ProjectChangesCard.vue'
import type { ChangedFile, ProjectChanges } from '../../../../../shared/types/changes'
import { node } from '../../../fixtures'

const now = new Date('2026-12-07T12:00:00.000Z')

function files(count: number): ChangedFile[] {
  return Array.from({ length: count }, (_, index) => ({
    path: `src/file-${index}.ts`,
    status: index === 0 ? 'untracked' : 'modified',
    staged: index === 1,
  }))
}

const changes: ProjectChanges = {
  projectId: 'api',
  branch: 'feat/cards',
  upstream: 'origin/feat/cards',
  files: files(10),
  fileCount: 12,
  unpushed: [{ oid: 'a1b2c3d', message: 'feat: cards', date: '2026-12-07T10:00:00.000Z' }],
  unpushedCount: 1,
  behind: 3,
}

function mount(hideChanges = false) {
  const project = node({ id: 'api', name: 'api', path: '/dev/api', hideChanges })
  return mountSuspended(ProjectChangesCard, { props: { entry: { project, changes }, shortcuts: ['vscode', 'warp-tab', 'remote'], remote: { provider: 'gitlab' as const, url: 'https://gitlab.com/me/api' }, now } })
}

describe('ProjectChangesCard', () => {
  afterEach(() => {
    useCookie('hangar-changes-files').value = null
  })

  it('shows the branch, ahead and behind counts and the first changed files', async () => {
    const wrapper = await mount()

    expect(wrapper.text()).toContain('feat/cards')
    expect(wrapper.find('.ahead').text()).toBe('1')
    expect(wrapper.find('.behind').text()).toBe('3')
    expect(wrapper.text()).toContain('12 uncommitted files')
    expect(wrapper.findAll('[data-testid="changed-file"]')).toHaveLength(8)
    expect(wrapper.find('[data-testid="changed-file"] .status').text()).toBe('U')
    expect(wrapper.findAll('.staged')).toHaveLength(1)
  })

  it('expands the file list and tells how many files are not listed', async () => {
    const wrapper = await mount()

    await wrapper.find('.more').trigger('click')

    expect(wrapper.findAll('[data-testid="changed-file"]')).toHaveLength(10)
    expect(wrapper.text()).toContain('2 more files are not listed.')
  })

  it('lists unpushed commits', async () => {
    const wrapper = await mount()

    expect(wrapper.find('[data-testid="unpushed-commit"]').text()).toContain('a1b2c3d')
    expect(wrapper.find('[data-testid="unpushed-commit"]').text()).toContain('feat: cards')
  })

  it('links the project to its details page and emits launches', async () => {
    const wrapper = await mount()

    expect(wrapper.find('a.name').attributes('href')).toBe('/projects/api')
    expect(wrapper.find('[data-shortcut="remote"] [data-provider="gitlab"]').exists()).toBe(true)
    await wrapper.find('[data-shortcut="warp-tab"]').trigger('click')

    expect(wrapper.emitted('launch')?.[0]?.[0]).toBe('warp-tab')
  })

  it('toggles the hidden state', async () => {
    const visible = await mount()
    const hidden = await mount(true)

    await visible.find('[data-testid="toggle-hidden"]').trigger('click')

    expect(visible.emitted('toggle-hidden')).toHaveLength(1)
    expect(visible.find('[data-testid="toggle-hidden"]').attributes('aria-label')).toBe('Hide api from Changes')
    expect(hidden.find('[data-testid="toggle-hidden"]').attributes('aria-label')).toBe('Show api in Changes')
    expect(hidden.find('[data-testid="changes-card"]').classes()).toContain('hidden')
  })

  it.each([
    ['four', 4, true],
    ['all', 10, false],
  ])('lists %s files before Show all', async (limit, count, more) => {
    useCookie('hangar-changes-files').value = limit

    const wrapper = await mount()

    expect(wrapper.findAll('[data-testid="changed-file"]')).toHaveLength(count)
    expect(wrapper.find('.more').exists()).toBe(more)
  })
})
