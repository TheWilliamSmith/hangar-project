import { mountSuspended, registerEndpoint } from '@nuxt/test-utils/runtime'
import { getQuery } from 'h3'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h } from 'vue'
import { useChanges } from '../../../../app/composables/workspace/useChanges'
import type { ChangesSnapshot, ProjectChanges } from '../../../../shared/types/changes'

const dirty: ProjectChanges = {
  projectId: 'web',
  branch: 'main',
  upstream: 'origin/main',
  files: [{ path: 'src/app.ts', status: 'modified', staged: false }],
  fileCount: 1,
  unpushed: [],
  unpushedCount: 0,
  behind: 0,
}

const requests: boolean[] = []
let cached: ChangesSnapshot = { changes: [], checkedAt: new Date().toISOString() }

registerEndpoint('/api/changes', (event) => {
  const refresh = getQuery(event).refresh === '1'
  requests.push(refresh)
  return refresh ? { changes: [dirty], checkedAt: new Date().toISOString() } : cached
})

async function setup() {
  let state: ReturnType<typeof useChanges> | null = null
  const Host = defineComponent({
    setup() {
      state = useChanges()
      return () => h('div')
    },
  })
  const wrapper = await mountSuspended(Host)
  await vi.waitFor(() => expect(state?.status.value).toBe('success'))
  return { wrapper, state: state as unknown as ReturnType<typeof useChanges> }
}

describe('useChanges', () => {
  afterEach(() => {
    requests.length = 0
    clearNuxtData('changes')
  })

  it('shows a recent snapshot without checking the repositories again', async () => {
    cached = { changes: [dirty], checkedAt: new Date().toISOString() }

    const { wrapper, state } = await setup()

    expect(state.changes.value).toEqual([dirty])
    expect(requests).toEqual([false])
    wrapper.unmount()
  })

  it('shows a stale snapshot at once, then replaces it with a fresh check', async () => {
    cached = { changes: [], checkedAt: '2026-01-01T00:00:00.000Z' }

    const { wrapper, state } = await setup()

    await vi.waitFor(() => expect(state.changes.value).toEqual([dirty]))
    expect(requests).toEqual([false, true])
    expect(state.refreshing.value).toBe(false)
    wrapper.unmount()
  })

  it('checks the repositories again on demand', async () => {
    cached = { changes: [], checkedAt: new Date().toISOString() }
    const { wrapper, state } = await setup()

    await state.revalidate()

    expect(state.changes.value).toEqual([dirty])
    expect(requests).toEqual([false, true])
    wrapper.unmount()
  })
})
