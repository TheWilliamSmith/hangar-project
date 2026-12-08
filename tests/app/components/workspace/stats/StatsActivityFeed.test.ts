import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import StatsActivityFeed from '../../../../../app/components/workspace/stats/StatsActivityFeed.vue'
import { names, now } from './fixtures'

describe('StatsActivityFeed', () => {
  it('lists commits and openings with their project and age', async () => {
    const wrapper = await mountSuspended(StatsActivityFeed, {
      props: {
        names,
        now,
        events: [
          { kind: 'commit', projectId: 'api', at: '2026-12-08T11:00:00.000Z', message: 'feat: add stats' },
          { kind: 'open', projectId: 'gone', at: '2026-12-07T12:00:00.000Z', message: null },
        ],
      },
    })
    const items = wrapper.findAll('.feed-item')

    expect(items.map(item => item.find('.project-link').text())).toEqual(['API', 'Removed project'])
    expect(items.map(item => item.find('.feed-text').text())).toEqual(['feat: add stats', 'Opened from Hangar'])
    expect(items[0]?.find('.feed-time').text()).toBe('1 hr. ago')
  })

  it('says when nothing happened yet', async () => {
    const wrapper = await mountSuspended(StatsActivityFeed, { props: { names, now, events: [] } })

    expect(wrapper.text()).toBe('Nothing yet.')
  })
})
