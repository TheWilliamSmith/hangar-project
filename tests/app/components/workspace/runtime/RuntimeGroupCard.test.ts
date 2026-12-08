import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import RuntimeGroupCard from '../../../../../app/components/workspace/runtime/RuntimeGroupCard.vue'
import type { RuntimeContainer, RuntimeGroup } from '../../../../../shared/types/runtime'

const web: RuntimeContainer = {
  id: 'abc',
  name: 'shop-web-1',
  image: 'node:24',
  service: 'web',
  state: 'running',
  status: 'Up 2 hours (healthy)',
  health: 'healthy',
  ports: [{ publicPort: 3000, privatePort: 3000, protocol: 'tcp' }],
  createdAt: '2026-12-07T10:00:00.000Z',
}

const db: RuntimeContainer = { ...web, id: 'def', name: 'shop-db-1', service: 'db', state: 'exited', status: 'Exited (0) 2 hours ago', health: null, ports: [] }

const running: RuntimeGroup = {
  key: 'compose:shop:/Users/me/dev/shop',
  kind: 'compose',
  name: 'shop',
  folder: '/Users/me/dev/shop',
  projectId: 'shop',
  running: true,
  relaunchable: false,
  self: false,
  containers: [web, db],
}

describe('RuntimeGroupCard', () => {
  it('shows the stack, its project and containers with port links', async () => {
    const wrapper = await mountSuspended(RuntimeGroupCard, { props: { group: running, projectName: 'Shop' } })

    expect(wrapper.find('.group-name').text()).toBe('shop')
    expect(wrapper.find('[data-testid="runtime-project"]').attributes('href')).toBe('/projects/shop')
    expect(wrapper.find('.folder').text()).toBe('~/dev/shop')
    expect(wrapper.find('[data-testid="runtime-state"]').text()).toBe('1/2 up')
    expect(wrapper.findAll('[data-testid="runtime-container"]').map(row => row.find('.container-name').text())).toEqual(['web', 'db'])
    const port = wrapper.find('a.port')
    expect(port.attributes('href')).toBe('http://localhost:3000')
    expect(port.attributes('rel')).toBe('noopener noreferrer')
    expect(wrapper.find('[data-testid="relaunch"]').exists()).toBe(false)
  })

  it('stops the stack or one running container', async () => {
    const wrapper = await mountSuspended(RuntimeGroupCard, { props: { group: running, projectName: 'Shop' } })

    await wrapper.find('[data-testid="stop-group"]').trigger('click')
    const stops = wrapper.findAll('[data-testid="stop-container"]')
    expect(stops).toHaveLength(1)
    expect(stops[0]?.attributes('aria-label')).toBe('Stop web')
    await stops[0]?.trigger('click')

    expect(wrapper.emitted('stop')).toEqual([[running]])
    expect(wrapper.emitted('stop-container')).toEqual([[running, web]])
  })

  it('hides the containers of a collapsed stack but keeps its state and actions', async () => {
    const wrapper = await mountSuspended(RuntimeGroupCard, { props: { group: running, projectName: 'Shop', collapsed: true } })

    expect(wrapper.classes()).toContain('collapsed')
    expect(wrapper.find('[data-testid="runtime-containers"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="runtime-state"]').text()).toBe('1/2 up')
    expect(wrapper.find('[data-testid="stop-group"]').exists()).toBe(true)
    expect(wrapper.find('[aria-label="Expand shop"]').attributes('aria-expanded')).toBe('false')
  })

  it('toggles from the chevron or the header, not from its buttons and links', async () => {
    const wrapper = await mountSuspended(RuntimeGroupCard, { props: { group: running, projectName: 'Shop' } })

    await wrapper.find('[aria-label="Collapse shop"]').trigger('click')
    await wrapper.find('.group-name').trigger('click')
    await wrapper.find('[data-testid="stop-group"]').trigger('click')
    await wrapper.find('[data-testid="runtime-project"]').trigger('click')

    expect(wrapper.emitted('toggle')).toEqual([[running.key], [running.key]])
  })

  it('never offers to stop Hangar’s own stack', async () => {
    const wrapper = await mountSuspended(RuntimeGroupCard, { props: { group: { ...running, self: true }, projectName: 'Hangar' } })

    expect(wrapper.find('.tag').text()).toBe('Hangar')
    expect(wrapper.find('[data-testid="stop-group"]').exists()).toBe(false)
    expect(wrapper.find('[data-testid="stop-container"]').exists()).toBe(false)
  })

  it('relaunches a stopped compose stack', async () => {
    const stopped = { ...running, running: false, relaunchable: true, containers: [{ ...web, state: 'exited' as const }] }
    const wrapper = await mountSuspended(RuntimeGroupCard, { props: { group: stopped, projectName: 'Shop' } })

    expect(wrapper.find('[data-testid="runtime-state"]').text()).toBe('Stopped')
    expect(wrapper.find('a.port').exists()).toBe(false)
    await wrapper.find('[data-testid="relaunch"]').trigger('click')
    expect(wrapper.emitted('relaunch')).toEqual([[stopped]])
  })

  it('cannot relaunch a stopped plain container', async () => {
    const plain = { ...running, key: 'container:abc', kind: 'container' as const, running: false, relaunchable: false, folder: null, projectId: null }
    const wrapper = await mountSuspended(RuntimeGroupCard, { props: { group: plain, projectName: null } })

    expect(wrapper.find('[data-testid="relaunch"]').exists()).toBe(false)
    expect(wrapper.find('.group-meta').text()).toBe('Container')
  })

  it('reopens a dev container in VS Code', async () => {
    const devcontainer = { ...running, kind: 'devcontainer' as const, running: false, relaunchable: true }
    const wrapper = await mountSuspended(RuntimeGroupCard, { props: { group: devcontainer, projectName: null } })

    expect(wrapper.find('[data-testid="relaunch"]').text()).toBe('Reopen in VS Code')
    expect(wrapper.find('[data-testid="runtime-project"]').exists()).toBe(false)
  })
})
