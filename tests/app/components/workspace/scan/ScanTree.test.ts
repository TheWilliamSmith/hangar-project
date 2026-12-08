import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import ScanTree from '../../../../../app/components/workspace/scan/ScanTree.vue'
import { scanNode } from '../../../fixtures'

describe('ScanTree', () => {
  const api = scanNode('/dev/group/api', { markers: ['node'] })
  const web = scanNode('/dev/group/web', { existingId: 'web-id', markers: ['git', 'node'] })
  const group = scanNode('/dev/group', { markers: [] }, [api, web])
  const nested = scanNode('/dev/mono/packages/ui', { name: 'ui' })
  const mono = scanNode('/dev/mono', {}, [nested])
  const props = { nodes: [group, mono], root: '/dev', selection: new Set(['/dev/group', '/dev/group/api']) }

  it('renders the tree with depth, markers and status', async () => {
    const wrapper = await mountSuspended(ScanTree, { props })

    const rows = wrapper.findAll('[data-testid="scan-row"]')
    expect(rows.map(row => row.find('.name').text())).toEqual(['group', 'api', 'web', 'mono', 'ui'])
    expect(rows.map(row => row.attributes('style'))).toEqual(['--depth: 0;', '--depth: 1;', '--depth: 1;', '--depth: 0;', '--depth: 1;'])
    expect(rows[0]?.text()).toContain('group · 2')
    expect(rows[2]?.findAll('.tag').map(tag => tag.text())).toEqual(['git', 'package.json'])
    expect(rows[2]?.text()).toContain('In Hangar')
  })

  it('shows the path relative to the parent only when it differs from the name', async () => {
    const wrapper = await mountSuspended(ScanTree, { props })

    const rows = wrapper.findAll('[data-testid="scan-row"]')
    expect(rows[1]?.find('.path').exists()).toBe(false)
    expect(rows[4]?.find('.path').text()).toBe('packages/ui')
  })

  it('checks selected folders and locks the ones already in Hangar', async () => {
    const wrapper = await mountSuspended(ScanTree, { props })

    const boxes = wrapper.findAll<HTMLInputElement>('input[type="checkbox"]')
    expect(boxes.map(box => box.element.checked)).toEqual([true, true, false, false, false])
    expect(boxes.map(box => box.element.disabled)).toEqual([false, false, true, false, false])
  })

  it('emits the toggled folder', async () => {
    const wrapper = await mountSuspended(ScanTree, { props })

    await wrapper.find('[aria-label="Import api"]').setValue(false)

    expect(wrapper.emitted('toggle')?.[0]).toEqual([api, false])
  })
})
