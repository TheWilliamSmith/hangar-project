import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import PackageDetailsSection from '../../../app/components/PackageDetailsSection.vue'

describe('PackageDetailsSection', () => {
  it('lists the Node versions asked by the project files', async () => {
    const wrapper = await mountSuspended(PackageDetailsSection, {
      props: { manifest: null, nodeVersions: [{ source: '.nvmrc', version: '24' }, { source: '.tool-versions', version: '24.1.0' }] },
    })

    expect(wrapper.findAll('[data-testid="node-version"]').map(item => [item.find('.mono').text(), item.find('.node-source').text()])).toEqual([['24', '.nvmrc'], ['24.1.0', '.tool-versions']])
    expect(wrapper.find('[data-testid="node-conflict"]').exists()).toBe(false)
    expect(wrapper.text()).toContain('No package.json in this folder.')
  })

  it('warns when the version files disagree', async () => {
    const wrapper = await mountSuspended(PackageDetailsSection, {
      props: { manifest: null, nodeVersions: [{ source: '.nvmrc', version: '22' }, { source: '.node-version', version: '24' }] },
    })

    expect(wrapper.find('[data-testid="node-conflict"]').text()).toBe('These files ask for different versions')
  })

  it('accepts any version when nothing is pinned', async () => {
    const wrapper = await mountSuspended(PackageDetailsSection, { props: { manifest: null } })

    expect(wrapper.find('.facts').exists()).toBe(false)
    expect(wrapper.text()).toContain('No package.json in this folder.')
  })
})
