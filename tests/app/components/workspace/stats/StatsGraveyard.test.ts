import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import StatsGraveyard from '../../../../../app/components/workspace/stats/StatsGraveyard.vue'
import { activity } from '../../../fixtures'
import { names, now } from './fixtures'

describe('StatsGraveyard', () => {
  it('lists the silent projects with their status and age', async () => {
    const wrapper = await mountSuspended(StatsGraveyard, {
      props: {
        names,
        now,
        projects: [
          activity('web', { status: 'dead', lastActivityAt: '2026-12-01T12:00:00.000Z' }),
          activity('api', { status: 'dormant' }),
        ],
      },
    })
    const graves = wrapper.findAll('[data-testid="grave"]')

    expect(graves.map(grave => grave.find('.project-link').text())).toEqual(['Web', 'API'])
    expect(graves.map(grave => grave.find('.chip').text())).toEqual(['Dead', 'Dormant'])
    expect(graves.map(grave => grave.find('.grave-age').text())).toEqual(['7 days ago', 'no commit found'])
  })

  it('celebrates when every project is alive', async () => {
    const wrapper = await mountSuspended(StatsGraveyard, { props: { names, now, projects: [] } })

    expect(wrapper.text()).toBe('No dormant project. Everything is alive.')
  })
})
