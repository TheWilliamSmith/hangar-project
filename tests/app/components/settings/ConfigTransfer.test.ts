import { mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime'
import { createError, readBody } from 'h3'
import { describe, expect, it, vi } from 'vitest'
import ConfigTransfer from '../../../../app/components/settings/ConfigTransfer.vue'

const requests: { apply: boolean }[] = []

registerEndpoint('/api/config/import', {
  method: 'POST',
  handler: async (event) => {
    const body = await readBody(event)
    requests.push({ apply: body.apply })
    if (body.config?.app !== 'hangar') {
      throw createError({ statusCode: 400, statusMessage: 'config.app: This file is not a Hangar config export' })
    }
    const skipped = [{ path: '/gone', reason: 'Path does not exist' }]
    return body.apply ? { created: 1, updated: 2, skipped, applied: true } : { created: 1, updated: 2, skipped, applied: false }
  },
})

async function choose(wrapper: Awaited<ReturnType<typeof mountSuspended>>, content: string, name = 'hangar-config.json') {
  const input = wrapper.find('[data-testid="config-file"]')
  Object.defineProperty(input.element, 'files', { value: [new File([content], name, { type: 'application/json' })], configurable: true })
  await input.trigger('change')
}

describe('ConfigTransfer', () => {
  it('links to the export download', async () => {
    const wrapper = await mountSuspended(ConfigTransfer)

    expect(wrapper.find('[data-testid="export-config"]').attributes()).toMatchObject({ href: '/api/config/export', download: '' })
  })

  it('previews an import, then applies it', async () => {
    requests.length = 0
    const wrapper = await mountSuspended(ConfigTransfer)

    await choose(wrapper, JSON.stringify({ app: 'hangar' }))

    await vi.waitFor(() => expect(wrapper.find('[data-testid="import-preview"]').text()).toContain('1 project to add, 2 projects to update.'))
    expect(wrapper.find('[data-testid="import-skipped"]').text()).toContain('/gone')
    await wrapper.find('[data-testid="apply-import"]').trigger('click')

    await vi.waitFor(() => expect(wrapper.find('[data-testid="import-result"]').text()).toBe('Imported: 1 project added, 2 projects updated.'))
    expect(wrapper.find('[data-testid="import-preview"]').exists()).toBe(false)
    expect(requests).toEqual([{ apply: false }, { apply: true }])
  })

  it('reports a file that is not JSON or not a Hangar export', async () => {
    const wrapper = await mountSuspended(ConfigTransfer)

    await choose(wrapper, '{broken')
    await vi.waitFor(() => expect(wrapper.find('[role="alert"]').text()).toBe('This file is not valid JSON'))

    await choose(wrapper, JSON.stringify({ app: 'other' }))
    await vi.waitFor(() => expect(wrapper.find('[role="alert"]').text()).toContain('This file is not a Hangar config export'))
    expect(wrapper.find('[data-testid="import-preview"]').exists()).toBe(false)
  })
})
