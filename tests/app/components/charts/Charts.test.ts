import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import ActivityChart from '../../../../app/components/charts/ActivityChart.vue'
import Punchcard from '../../../../app/components/charts/Punchcard.vue'
import RankedBars from '../../../../app/components/charts/RankedBars.vue'
import SegmentedBar from '../../../../app/components/charts/SegmentedBar.vue'
import SparkArea from '../../../../app/components/charts/SparkArea.vue'

const series = [
  { key: 'hangar', label: 'hangar', color: 'orange', values: [1, 4, 2], area: true },
  { key: 'other', label: 'Other projects', color: 'gray', values: [0, 3, 5], dashed: true },
]

describe('ActivityChart', () => {
  const props = { labels: ['Dec 5', 'Dec 6', 'Dec 7'], series, unit: 'Commits' }

  it('draws one line per series with a legend', async () => {
    const wrapper = await mountSuspended(ActivityChart, { props })

    expect(wrapper.findAll('[data-testid="series-line"]')).toHaveLength(2)
    expect(wrapper.findAll('.legend-item').map(item => item.text())).toEqual(['hangar', 'Other projects'])
    expect(wrapper.find('.plot').attributes('aria-label')).toContain('Commits over time, hangar, Other projects')
  })

  it('reads the values with the arrow keys', async () => {
    const wrapper = await mountSuspended(ActivityChart, { props })
    const plot = wrapper.find('.plot')

    await plot.trigger('keydown', { key: 'ArrowRight' })
    await plot.trigger('keydown', { key: 'ArrowRight' })
    const tooltip = wrapper.find('[data-testid="chart-tooltip"]')

    expect(tooltip.find('.tooltip-title').text()).toBe('Dec 6')
    expect(tooltip.findAll('.tooltip-row').map(row => row.text())).toEqual(['4hangar', '3Other projects'])

    await plot.trigger('keydown', { key: 'ArrowLeft' })
    await plot.trigger('keydown', { key: 'ArrowLeft' })
    expect(wrapper.find('.tooltip-title').text()).toBe('Dec 5')

    await plot.trigger('keydown', { key: 'Escape' })
    expect(wrapper.find('[data-testid="chart-tooltip"]').exists()).toBe(false)
  })

  it('switches to a data table', async () => {
    const wrapper = await mountSuspended(ActivityChart, { props })

    await wrapper.find('[data-testid="table-toggle"]').trigger('click')

    expect(wrapper.find('[data-testid="table-toggle"]').attributes('aria-pressed')).toBe('true')
    expect(wrapper.find('.plot').exists()).toBe(false)
    expect(wrapper.findAll('thead th').map(cell => cell.text())).toEqual(['Period', 'hangar', 'Other projects'])
    expect(wrapper.findAll('tbody tr').map(row => row.text())).toEqual(['Dec 510', 'Dec 643', 'Dec 725'])
  })
})

describe('RankedBars', () => {
  it('scales each bar against the biggest value', async () => {
    const wrapper = await mountSuspended(RankedBars, {
      props: {
        rows: [
          { key: 'a', label: 'hangar', value: 40, display: '40 commits' },
          { key: 'b', label: 'site', value: 10, display: '10 commits' },
        ],
      },
    })

    const rows = wrapper.findAll('[data-testid="ranked-row"]')
    expect(rows.map(row => row.find('.ranked-label').text())).toEqual(['hangar', 'site'])
    expect(rows[1]?.attributes('title')).toBe('site: 10 commits')
    expect(rows.map(row => row.find('.ranked-fill').attributes('style'))).toEqual([
      expect.stringContaining('width: 100%'),
      expect.stringContaining('width: 25%'),
    ])
  })

  it('accepts a fixed scale and a custom label', async () => {
    const wrapper = await mountSuspended(RankedBars, {
      props: { rows: [{ key: 'a', label: 'Vue', value: 5, display: '5' }], max: 20 },
      slots: { label: ({ row, index }: { row: { label: string }, index: number }) => `#${index + 1} ${row.label}` },
    })

    expect(wrapper.find('.ranked-label').text()).toBe('#1 Vue')
    expect(wrapper.find('.ranked-fill').attributes('style')).toContain('width: 25%')
  })
})

describe('SegmentedBar', () => {
  it('sizes the segments, labels the big ones and lists every status', async () => {
    const wrapper = await mountSuspended(SegmentedBar, {
      props: {
        unit: 'projects',
        segments: [
          { key: 'active', label: 'Active', value: 15, color: 'red', ink: 'white', hint: 'Last 2 weeks' },
          { key: 'recent', label: 'Recent', value: 1, color: 'blue', ink: 'white' },
          { key: 'dead', label: 'Dead', value: 0, color: 'gray', ink: 'white' },
        ],
      },
    })

    const segments = wrapper.findAll('[data-testid="segment"]')
    expect(segments).toHaveLength(2)
    expect(segments.map(segment => segment.text())).toEqual(['94%', ''])
    expect(wrapper.find('.bar').attributes('aria-label')).toBe('Active: 15 projects (94%), Recent: 1 projects (6%)')
    expect(wrapper.findAll('.legend-row').map(row => row.text())).toEqual(['Active Last 2 weeks15', 'Recent 1', 'Dead 0'])
  })
})

describe('Punchcard', () => {
  it('shades the cells and describes the hovered one', async () => {
    const values = Array.from({ length: 168 }, () => 0)
    values[14] = 4
    values[24 + 9] = 1
    const wrapper = await mountSuspended(Punchcard, { props: { values } })
    const cells = wrapper.findAll('[data-testid="punch-cell"]')

    expect(cells).toHaveLength(168)
    expect(cells.filter(cell => !cell.classes('zero'))).toHaveLength(2)
    expect(cells[14]?.attributes('style')).toContain('--level: 1')
    expect(cells[33]?.attributes('aria-label')).toBe('Tue 09:00: 1 commits')

    await cells[14]?.trigger('pointerenter')
    expect(wrapper.find('.detail').text()).toBe('Mon 14:00–15:00 · 4 commits')

    await cells[14]?.trigger('pointerleave')
    expect(wrapper.find('.detail').text()).toBe('Hover a cell to read it')
  })
})

describe('SparkArea', () => {
  it('draws a line and its area', async () => {
    const wrapper = await mountSuspended(SparkArea, { props: { values: [0, 2, 1], color: 'red' } })

    expect(wrapper.find('.spark-line').attributes('d')).toMatch(/^M0,40 C/)
    expect(wrapper.find('.spark-area').attributes('d')).toMatch(/Z$/)
  })
})
