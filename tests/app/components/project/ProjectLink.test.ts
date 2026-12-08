import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'
import ProjectLink from '../../../../app/components/project/ProjectLink.vue'

describe('ProjectLink', () => {
  it('links to the encoded project page', async () => {
    const wrapper = await mountSuspended(ProjectLink, { props: { projectId: 'a b', name: 'API' } })

    expect(wrapper.find('a').attributes('href')).toBe('/projects/a%20b')
    expect(wrapper.text()).toBe('API')
  })
})
