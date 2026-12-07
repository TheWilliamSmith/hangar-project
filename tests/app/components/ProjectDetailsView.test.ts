import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import ProjectDetailsView from '../../../app/components/ProjectDetailsView.vue'
import type { ProjectDetails } from '../../../shared/types/details'
import { node } from '../fixtures'

const now = new Date('2026-12-07T12:00:00.000Z')
const group = node({ id: 'group', name: 'group', path: '/dev/group' })
const api = node(
  { id: 'api', name: 'api', path: '/dev/group/api', parentId: 'group', tags: ['backend'], pinned: true },
  [node({ id: 'worker', name: 'worker', path: '/dev/group/api/worker', parentId: 'api' })],
)

const details: ProjectDetails = {
  available: true,
  insight: { stacks: ['nestjs', 'docker'], branch: 'main', remote: { provider: 'github', url: 'https://github.com/me/api' } },
  manifest: {
    name: 'api',
    version: '1.0.0',
    description: 'Public API',
    packageManager: 'pnpm@10.0.0',
    node: '>=24',
    scripts: [{ name: 'dev', command: 'nest start --watch' }, { name: 'test', command: 'vitest' }],
    dependencies: 2,
    devDependencies: 1,
  },
  git: { branches: ['develop', 'main'], branchCount: 3, lastActivity: { message: 'commit: add cards', date: '2026-12-07T10:00:00.000Z' } },
  files: ['readme', 'tests'],
}

function mount(overrides: Partial<{ details: ProjectDetails | null }> = {}) {
  return mountSuspended(ProjectDetailsView, { props: { project: api, ancestors: [group], details, now, ...overrides } })
}

describe('ProjectDetailsView', () => {
  it('shows the breadcrumb, description and every section', async () => {
    const wrapper = await mount()

    expect(wrapper.find('nav[aria-label="Breadcrumb"]').findAll('.crumb').map(crumb => crumb.text())).toEqual(['Projects', 'group', 'api'])
    expect(wrapper.text()).toContain('Public API')
    expect(wrapper.text()).toContain('api@1.0.0')
    expect(wrapper.text()).toContain('2 dependencies · 1 dev dependency')
    expect(wrapper.findAll('[data-testid="script"]').map(row => row.text())).toEqual(['devnest start --watch', 'testvitest'])
    expect(wrapper.findAll('[data-testid="stack-badge"]').map(badge => badge.text())).toEqual(['NestJS', 'Docker'])
  })

  it('shows git details with the current branch highlighted', async () => {
    const wrapper = await mount()
    const branches = wrapper.findAll('[data-testid="branch"]')

    expect(branches.map(branch => branch.text())).toEqual(['develop', 'main'])
    expect(branches[1]?.classes()).toContain('current')
    expect(wrapper.text()).toContain('+1 more')
    expect(wrapper.text()).toContain('commit: add cards')
    expect(wrapper.find('[data-testid="remote-link"]').attributes()).toMatchObject({
      href: 'https://github.com/me/api',
      target: '_blank',
      rel: 'noopener noreferrer',
    })
  })

  it('marks the project files found in the folder', async () => {
    const wrapper = await mount()
    const present = wrapper.findAll('[data-testid="project-file"].present').map(file => file.text())

    expect(present).toEqual(['README', 'Tests'])
  })

  it('links the sub-projects to their own page', async () => {
    const wrapper = await mount()

    expect(wrapper.find('[data-testid="sub-project"]').attributes('href')).toBe('/projects/worker')
  })

  it('emits launch shortcuts without the details one', async () => {
    const wrapper = await mount()
    const shortcuts = wrapper.findAll('[data-shortcut]')

    expect(shortcuts.map(button => button.attributes('data-shortcut'))).toEqual(['vscode', 'warp-tab', 'warp-window', 'remote'])
    await shortcuts[1]?.trigger('click')

    expect(wrapper.emitted('launch')?.[0]?.[0]).toBe('warp-tab')
  })

  it('warns when the folder cannot be read', async () => {
    const wrapper = await mount({ details: { ...details, available: false, manifest: null, git: null, files: [] } })

    expect(wrapper.find('[role="status"]').text()).toContain('cannot read this folder')
    expect(wrapper.text()).toContain('Not a git repository.')
    expect(wrapper.text()).toContain('No package.json in this folder.')
  })
})
