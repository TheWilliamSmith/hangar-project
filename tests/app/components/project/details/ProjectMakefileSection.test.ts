import { mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime'
import { readBody } from 'h3'
import { beforeEach, describe, expect, it } from 'vitest'
import ProjectMakefileSection from '../../../../../app/components/project/details/ProjectMakefileSection.vue'
import type { ProjectMakefile } from '../../../../../shared/types/makefile'
import { project } from '../../../fixtures'

const saved: unknown[] = []

registerEndpoint('/api/projects', { method: 'GET', handler: () => [] })
registerEndpoint('/api/insights', { method: 'GET', handler: () => ({}) })
registerEndpoint('/api/projects/stack', {
  method: 'PATCH',
  handler: async (event) => {
    const body = await readBody(event)
    saved.push(body)
    return body
  },
})

const makefile: ProjectMakefile = {
  file: 'Makefile',
  targets: [
    { name: 'up', description: 'Start the stack', recipe: ['docker compose up -d', '@echo ready'] },
    { name: 'test', description: null, recipe: [] },
  ],
  truncated: false,
}

function mount(runCommands: string[] = [], file: ProjectMakefile = makefile) {
  return mountSuspended(ProjectMakefileSection, {
    props: { project: project({ id: 'stack', name: 'stack', runCommands }), makefile: file, suggestions: ['pnpm dev'] },
  })
}

async function settle(): Promise<void> {
  await new Promise(resolve => setTimeout(resolve))
}

describe('ProjectMakefileSection', () => {
  beforeEach(() => {
    saved.length = 0
  })

  it('lists the targets with their description, default and recipe', async () => {
    const wrapper = await mount()
    const targets = wrapper.findAll('[data-testid="make-target"]')

    expect(wrapper.find('.summary').text()).toBe('Makefile2 targets')
    expect(targets.map(target => target.find('.target-name').text())).toEqual(['up', 'test'])
    expect(targets[0]?.find('.tag').text()).toBe('default')
    expect(targets[0]?.find('.target-description').text()).toBe('Start the stack')
    expect(targets[0]?.find('[data-testid="make-recipe"]').text()).toBe('docker compose up -d\n@echo ready')
    expect(targets[1]?.text()).toContain('No recipe')
  })

  it('runs a target in Warp', async () => {
    const wrapper = await mount()

    await wrapper.findAll('[data-testid="run-make-target"]')[1]?.trigger('click')

    expect(wrapper.emitted('run')).toEqual([['test']])
  })

  it('adds a target after the planned run commands', async () => {
    const wrapper = await mount()

    await wrapper.find('[data-testid="add-make-target"]').trigger('click')
    await settle()

    expect(saved).toEqual([{ runCommands: ['pnpm dev', 'make up'] }])
  })

  it('marks a target already in the run commands and stops at four panes', async () => {
    const planned = await mount(['make up'])
    const buttons = planned.findAll('[data-testid="add-make-target"]')
    expect(buttons[0]?.attributes('disabled')).toBeDefined()
    expect(buttons[0]?.attributes('aria-label')).toBe('make up is in the run commands')
    expect(buttons[1]?.attributes('disabled')).toBeUndefined()

    const full = await mount(['a', 'b', 'c', 'd'])
    expect(full.findAll('[data-testid="add-make-target"]').every(button => button.attributes('disabled') !== undefined)).toBe(true)
  })

  it('pages the targets ten at a time', async () => {
    const targets = Array.from({ length: 12 }, (_, index) => ({ name: `t${index + 1}`, description: null, recipe: [] }))
    const wrapper = await mount([], { file: 'Makefile', targets, truncated: false })
    const names = () => wrapper.findAll('.target-name').map(name => name.text())

    expect(names()).toEqual(targets.slice(0, 10).map(target => target.name))
    expect(wrapper.find('.pagination-range').text()).toBe('1–10 of 12')
    expect(wrapper.findAll('[data-testid="make-target"]').map(row => row.attributes('style'))).toEqual(targets.slice(0, 10).map((_, index) => `--row: ${index};`))
    expect(wrapper.find('.targets').classes()).not.toContain('cascade-restart')

    await wrapper.find('[data-testid="next-page"]').trigger('click')

    expect(names()).toEqual(['t11', 't12'])
    expect(wrapper.find('.targets').classes()).toContain('cascade-restart')
    expect(wrapper.findAll('[data-testid="make-target"]').every(row => row.classes('cascade'))).toBe(true)
    expect(wrapper.find('.target .tag').exists()).toBe(false)
  })

  it('does not page ten targets or less', async () => {
    const wrapper = await mount()

    expect(wrapper.find('[data-testid="pagination"]').exists()).toBe(false)
  })
})
