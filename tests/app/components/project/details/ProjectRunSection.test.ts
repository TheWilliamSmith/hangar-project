import { mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime'
import { readBody } from 'h3'
import { beforeEach, describe, expect, it } from 'vitest'
import ProjectRunSection from '../../../../../app/components/project/details/ProjectRunSection.vue'
import { project } from '../../../fixtures'

const saved: unknown[] = []

registerEndpoint('/api/projects', { method: 'GET', handler: () => [] })
registerEndpoint('/api/insights', { method: 'GET', handler: () => ({}) })
registerEndpoint('/api/projects/web', {
  method: 'PATCH',
  handler: async (event) => {
    const body = await readBody(event)
    saved.push(body)
    return body
  },
})

const web = project({ id: 'web', name: 'web' })

function mount(overrides: { runCommands?: string[], suggestions?: string[], loading?: boolean } = {}) {
  return mountSuspended(ProjectRunSection, {
    props: {
      project: { ...web, runCommands: overrides.runCommands ?? [] },
      suggestions: overrides.suggestions ?? ['pnpm dev', 'docker compose up'],
      loading: overrides.loading ?? false,
    },
  })
}

async function settle(): Promise<void> {
  await new Promise(resolve => setTimeout(resolve))
}

describe('ProjectRunSection', () => {
  beforeEach(() => {
    saved.length = 0
  })

  it('shows the first detected command and runs it', async () => {
    const wrapper = await mount()
    const commands = wrapper.findAll('[data-testid="run-command"]')

    expect(commands.map(command => command.find('code').text())).toEqual(['$ pnpm dev'])
    expect(commands[0]?.find('.tag').text()).toBe('detected')

    await wrapper.find('[data-testid="run-project"]').trigger('click')
    expect(wrapper.emitted('run')).toHaveLength(1)
  })

  it('shows the saved commands as panes', async () => {
    const wrapper = await mount({ runCommands: ['docker compose up', 'pnpm dev'] })

    expect(wrapper.findAll('[data-testid="run-command"]').map(command => command.find('code').text())).toEqual(['$ docker compose up', '$ pnpm dev'])
    expect(wrapper.find('.tag').exists()).toBe(false)
  })

  it('cannot run without a command', async () => {
    const wrapper = await mount({ suggestions: [] })

    expect(wrapper.find('[data-testid="run-project"]').attributes('disabled')).toBeDefined()
    expect(wrapper.text()).toContain('No command detected')
  })

  it('saves edited commands with a detected suggestion added', async () => {
    const wrapper = await mount()

    await wrapper.find('[data-testid="edit-run"]').trigger('click')
    await wrapper.find('[data-testid="run-suggestion"]').trigger('click')
    await wrapper.findAll('[data-testid="run-command-input"]')[0]?.setValue('  pnpm dev --host  ')
    await wrapper.find('form').trigger('submit')
    await settle()

    expect(saved).toEqual([{ runCommands: ['pnpm dev --host', 'docker compose up'] }])
  })

  it('blocks a command Warp would misread', async () => {
    const wrapper = await mount()

    await wrapper.find('[data-testid="edit-run"]').trigger('click')
    await wrapper.find('[data-testid="run-command-input"]').setValue('pnpm dev --port {{port}}')
    await wrapper.find('form').trigger('submit')
    await settle()

    expect(wrapper.find('.field-error').text()).toContain('{{')
    expect(saved).toEqual([])
  })

  it('goes back to the detected command', async () => {
    const wrapper = await mount({ runCommands: ['make up'] })

    await wrapper.find('[data-testid="edit-run"]').trigger('click')
    const reset = wrapper.findAll('button').find(button => button.text() === 'Use detected')
    await reset?.trigger('click')
    await settle()

    expect(saved).toEqual([{ runCommands: [] }])
  })
})
