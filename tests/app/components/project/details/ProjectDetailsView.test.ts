import { mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import ProjectDetailsView from '../../../../../app/components/project/details/ProjectDetailsView.vue'
import type { ProjectDetails } from '../../../../../shared/types/details'
import { node } from '../../../fixtures'

registerEndpoint('/api/projects', { method: 'GET', handler: () => [] })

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
    volta: null,
    homepage: null,
    bugs: null,
    scripts: [{ name: 'dev', command: 'nest start --watch' }, { name: 'test', command: 'vitest' }],
    dependencies: 2,
    devDependencies: 1,
  },
  git: { branches: ['develop', 'main'], branchCount: 3, lastActivity: { message: 'commit: add cards', date: '2026-12-07T10:00:00.000Z' } },
  files: ['readme', 'tests'],
  detectedLinks: [{ label: 'Repository', url: 'https://github.com/me/api', icon: 'github' }],
  runSuggestions: ['pnpm dev', 'docker compose up'],
  makefile: { file: 'Makefile', targets: [{ name: 'up', description: 'Start the stack', recipe: ['docker compose up -d'] }], truncated: false },
  readme: { file: 'README.md', blocks: [{ type: 'heading', depth: 1, children: [{ type: 'text', value: 'Public API' }] }], truncated: false },
  nodeVersions: [{ source: '.nvmrc', version: '24.1.0' }, { source: 'engines', version: '>=24' }],
}

function mount(overrides: Partial<{ details: ProjectDetails | null, project: typeof api }> = {}) {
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

  it('opens the sections with where you left off, then the project notes', async () => {
    const wrapper = await mount()

    expect(wrapper.findAll('.detail-title').map(title => title.text()).slice(0, 2)).toEqual(['Pick up where you left off', 'Notes'])
    expect(wrapper.find('[data-testid="add-notes"]').exists()).toBe(true)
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

    expect(shortcuts.map(button => button.attributes('data-shortcut'))).toEqual(['vscode', 'warp-tab', 'warp-window', 'run', 'remote'])
    await shortcuts[1]?.trigger('click')

    expect(wrapper.emitted('launch')?.[0]?.[0]).toBe('warp-tab')
  })

  it('lists the saved links and opens them from the hero', async () => {
    const linked = {
      ...api,
      links: [
        { label: 'Local', url: 'http://localhost:4000/', icon: 'laptop' as const },
        { label: 'Production', url: 'https://api.example.com/', icon: 'rocket' as const },
      ],
    }
    const wrapper = await mount({ project: linked })
    const rows = wrapper.findAll('[data-testid="project-link"]')
    const hero = wrapper.findAll('a[data-shortcut="links"]')

    expect(rows.map(row => row.find('a').attributes('href'))).toEqual(['http://localhost:4000/', 'https://api.example.com/'])
    expect(hero.map(link => link.attributes('aria-label'))).toEqual(['Open Local for api', 'Open Production for api'])
    expect(hero[0]?.attributes()).toMatchObject({ target: '_blank', rel: 'noopener noreferrer' })
  })

  it('shows the links detected in the project next to the add button', async () => {
    const wrapper = await mount()

    expect(wrapper.findAll('[data-testid="project-link"]')).toHaveLength(0)
    expect(wrapper.find('[data-testid="detected-link"] a').attributes('href')).toBe('https://github.com/me/api')
    expect(wrapper.find('[data-testid="add-link"]').exists()).toBe(true)
  })

  it('shows skeletons while the details load', async () => {
    const wrapper = await mount({ details: null })

    expect(wrapper.findAll('[data-testid="skeleton"]').length).toBeGreaterThanOrEqual(4)
    expect(wrapper.text()).not.toContain('Not a git repository.')
    expect(wrapper.text()).not.toContain('No package.json in this folder.')
  })

  it('warns when the folder cannot be read', async () => {
    const wrapper = await mount({ details: { ...details, available: false, manifest: null, git: null, files: [] } })

    expect(wrapper.find('[role="status"]').text()).toContain('cannot read this folder')
    expect(wrapper.text()).toContain('Not a git repository.')
    expect(wrapper.text()).toContain('No package.json in this folder.')
  })

  it('shows the README and the expected Node versions', async () => {
    const wrapper = await mount()

    expect(wrapper.find('[data-testid="readme"]').text()).toBe('Public API')
    expect(wrapper.findAll('[data-testid="node-version"]').map(item => item.find('.mono').text())).toEqual(['24.1.0', '>=24'])
  })

  it('hides the README section when the project has none', async () => {
    const wrapper = await mount({ details: { ...details, readme: null } })

    expect(wrapper.find('[data-testid="readme"]').exists()).toBe(false)
  })
})
