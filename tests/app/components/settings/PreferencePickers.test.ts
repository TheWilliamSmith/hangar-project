import { mountSuspended } from '@nuxt/test-utils/runtime'
import { afterEach, describe, expect, it } from 'vitest'
import type { Component } from 'vue'
import ChangesFilesPicker from '../../../../app/components/settings/ChangesFilesPicker.vue'
import DateStylePicker from '../../../../app/components/settings/DateStylePicker.vue'
import DensityPicker from '../../../../app/components/settings/DensityPicker.vue'
import HiddenChangesPicker from '../../../../app/components/settings/HiddenChangesPicker.vue'
import MotionPicker from '../../../../app/components/settings/MotionPicker.vue'
import NameActionPicker from '../../../../app/components/settings/NameActionPicker.vue'
import ProjectDetailsPicker from '../../../../app/components/settings/ProjectDetailsPicker.vue'
import ProjectSortPicker from '../../../../app/components/settings/ProjectSortPicker.vue'
import ProjectViewPicker from '../../../../app/components/settings/ProjectViewPicker.vue'
import SidebarPagesPicker from '../../../../app/components/settings/SidebarPagesPicker.vue'
import StartPagePicker from '../../../../app/components/settings/StartPagePicker.vue'
import StatsRangePicker from '../../../../app/components/settings/StatsRangePicker.vue'

interface SingleCase {
  picker: Component
  cookie: string
  labels: string[]
  fallback: string
  chosen: string
}

const singles: [string, SingleCase][] = [
  ['DensityPicker', { picker: DensityPicker, cookie: 'hangar-density', labels: ['Comfortable', 'Compact'], fallback: 'comfortable', chosen: 'compact' }],
  ['MotionPicker', { picker: MotionPicker, cookie: 'hangar-motion', labels: ['Full', 'Reduced', 'Off'], fallback: 'full', chosen: 'off' }],
  ['DateStylePicker', { picker: DateStylePicker, cookie: 'hangar-dates', labels: ['Relative', 'Absolute'], fallback: 'relative', chosen: 'absolute' }],
  ['ProjectViewPicker', { picker: ProjectViewPicker, cookie: 'hangar-view', labels: ['Table', 'Cards'], fallback: 'table', chosen: 'cards' }],
  ['ProjectSortPicker', { picker: ProjectSortPicker, cookie: 'hangar-project-sort', labels: ['Name', 'Last opened', 'Recently added'], fallback: 'name', chosen: 'opened' }],
  ['NameActionPicker', { picker: NameActionPicker, cookie: 'hangar-name-action', labels: ['VS Code', 'Warp tab', 'Details page'], fallback: 'vscode', chosen: 'details' }],
  ['StartPagePicker', { picker: StartPagePicker, cookie: 'hangar-start-page', labels: ['Projects', 'Changes', 'Running', 'Stats'], fallback: 'projects', chosen: 'running' }],
  ['ChangesFilesPicker', { picker: ChangesFilesPicker, cookie: 'hangar-changes-files', labels: ['4 files', '8 files', 'All files'], fallback: 'eight', chosen: 'all' }],
  ['HiddenChangesPicker', { picker: HiddenChangesPicker, cookie: 'hangar-changes-hidden', labels: ['Hidden', 'Shown'], fallback: 'hidden', chosen: 'shown' }],
  ['StatsRangePicker', { picker: StatsRangePicker, cookie: 'hangar-stats-range', labels: ['7 days', '30 days', '90 days', '12 months'], fallback: '30d', chosen: '12m' }],
]

const cookies = [...singles.map(([, item]) => item.cookie), 'hangar-sidebar-pages', 'hangar-project-details']

describe('preference pickers', () => {
  afterEach(() => {
    for (const name of cookies) {
      useCookie(name).value = null
    }
  })

  it.each(singles)('%s draws every option and starts on the default', async (_, { picker, labels, fallback }) => {
    const wrapper = await mountSuspended(picker)

    expect(wrapper.findAll('.label').map(label => label.text())).toEqual(labels)
    expect(wrapper.findAll('.preview')).toHaveLength(labels.length)
    expect(wrapper.find('input:checked').attributes('value')).toBe(fallback)
  })

  it.each(singles)('%s stores the chosen option in this browser', async (_, { picker, cookie, chosen }) => {
    const wrapper = await mountSuspended(picker)

    await wrapper.find(`input[value="${chosen}"]`).setValue(true)

    expect(useCookie(cookie).value).toBe(chosen)
    expect(wrapper.find('.choice.selected').attributes('data-value')).toBe(chosen)
  })

  it('lists the optional sidebar pages, all shown by default', async () => {
    const wrapper = await mountSuspended(SidebarPagesPicker)

    expect(wrapper.findAll('.label').map(label => label.text())).toEqual(['Changes', 'Running', 'Stats', 'Import'])
    expect(wrapper.findAll('input:checked')).toHaveLength(4)

    await wrapper.find('input[value="import"]').setValue(false)

    expect(useCookie('hangar-sidebar-pages').value).toEqual(['changes', 'running', 'stats'])
    expect(wrapper.find('.choice[data-value="import"] .muted').exists()).toBe(true)
  })

  it('lists the project details, all shown by default', async () => {
    const wrapper = await mountSuspended(ProjectDetailsPicker)

    expect(wrapper.findAll('.label').map(label => label.text())).toEqual(['Folder', 'Branch', 'Stack', 'Tags', 'Last opened'])
    expect(wrapper.findAll('input:checked')).toHaveLength(5)

    await wrapper.find('input[value="branch"]').setValue(false)

    expect(useCookie('hangar-project-details').value).toEqual(['path', 'stack', 'tags', 'opened'])
    expect(wrapper.find('.choice[data-value="branch"] .card-preview.off').exists()).toBe(true)
  })
})
