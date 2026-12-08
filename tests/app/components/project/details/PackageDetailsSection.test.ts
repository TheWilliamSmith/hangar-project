import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import PackageDetailsSection from '../../../../../app/components/project/details/PackageDetailsSection.vue'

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

  it('pages the scripts ten at a time', async () => {
    const scripts = Array.from({ length: 15 }, (_, index) => ({ name: `s${index + 1}`, command: `echo ${index + 1}` }))
    const wrapper = await mountSuspended(PackageDetailsSection, {
      props: {
        manifest: { name: 'api', version: null, description: null, packageManager: null, node: null, volta: null, homepage: null, bugs: null, scripts, dependencies: 0, devDependencies: 0 },
      },
    })
    const names = () => wrapper.findAll('[data-testid="script"] .name').map(name => name.text())

    expect(names()).toHaveLength(10)
    expect(wrapper.find('[data-testid="script"]').classes()).toContain('cascade')
    expect(wrapper.findAll('[data-testid="script"]')[3]?.attributes('style')).toBe('--row: 3;')

    await wrapper.find('[data-testid="next-page"]').trigger('click')

    expect(wrapper.find('.scripts').classes()).toContain('cascade-restart')

    expect(names()).toEqual(['s11', 's12', 's13', 's14', 's15'])
    expect(wrapper.find('.pagination-range').text()).toBe('11–15 of 15')
  })
})
