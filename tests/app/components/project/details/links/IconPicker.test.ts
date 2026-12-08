import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import IconPicker from '../../../../../../app/components/project/details/links/IconPicker.vue'

describe('IconPicker', () => {
  it('marks the selected icon and lists tools before general icons', async () => {
    const wrapper = await mountSuspended(IconPicker, { props: { modelValue: 'figma' } })

    expect(wrapper.findAll('h3').map(title => title.text())).toEqual(['Tools', 'General'])
    expect(wrapper.find('[aria-checked="true"]').attributes('data-icon-option')).toBe('figma')
    expect(wrapper.findAll('[data-icon-option]').length).toBeGreaterThan(150)
  })

  it('filters icons by name', async () => {
    const wrapper = await mountSuspended(IconPicker, { props: { modelValue: 'link' } })

    await wrapper.find('input[name="icon-search"]').setValue('google')

    const options = wrapper.findAll('[data-icon-option]').map(option => option.attributes('data-icon-option'))
    expect(options).toContain('googleanalytics')
    expect(options.every(option => option?.startsWith('google'))).toBe(true)
    expect(wrapper.findAll('h3').map(title => title.text())).toEqual(['Tools'])
  })

  it('tells when nothing matches', async () => {
    const wrapper = await mountSuspended(IconPicker, { props: { modelValue: 'link' } })

    await wrapper.find('input[name="icon-search"]').setValue('zzzz')

    expect(wrapper.text()).toContain('No icon matches')
  })

  it('updates the model and reports a manual pick', async () => {
    const wrapper = await mountSuspended(IconPicker, { props: { modelValue: 'link' } })

    await wrapper.find('[data-icon-option="rocket"]').trigger('click')

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['rocket'])
    expect(wrapper.emitted('pick')?.[0]).toEqual(['rocket'])
  })
})
