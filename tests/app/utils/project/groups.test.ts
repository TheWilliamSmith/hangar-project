import { describe, expect, it } from 'vitest'
import type { GroupOption } from '../../../../app/types/project/projects'
import { closestGroup, containsFolder, rankGroups } from '../../../../app/utils/project/groups'

const devops: GroupOption = { id: 'devops', name: 'DevOps', path: '/Users/dev/Work/DevOps', trail: ['Work'] }
const components: GroupOption = { id: 'components', name: 'ci-components', path: '/Users/dev/Work/DevOps/ci-components', trail: ['Work', 'DevOps'] }
const templates: GroupOption = { id: 'templates', name: 'ci-templates', path: '/Users/dev/Work/DevOps/ci-templates', trail: ['Work', 'DevOps'] }
const app: GroupOption = { id: 'app', name: 'App', path: '/Users/dev/Dev/App', trail: ['Dev'] }
const groups = [app, devops, templates, components]

const names = (query: string, folder = '') => rankGroups(groups, query, folder, 10).map(group => group.name)

describe('group ranking', () => {
  it('tells whether a group folder contains a project folder, typed with ~ or not', () => {
    expect(containsFolder(components, '/Users/dev/Work/DevOps/ci-components/ci-data')).toBe(true)
    expect(containsFolder(components, '~/Work/DevOps/ci-components/ci-data/')).toBe(true)
    expect(containsFolder(components, '~/Work/DevOps/ci-components')).toBe(false)
    expect(containsFolder(components, '~/Work/DevOps/ci-components-old/x')).toBe(false)
  })

  it('ranks exact names, then prefixes, then words, then letters in order', () => {
    expect(names('ci-components')).toEqual(['ci-components'])
    expect(names('ci')).toEqual(['ci-components', 'ci-templates'])
    expect(names('comp')).toEqual(['ci-components'])
    expect(names('cicomp')).toEqual(['ci-components'])
  })

  it('finds groups by parent name or folder', () => {
    expect(names('work')).toEqual(['ci-components', 'ci-templates', 'DevOps'])
    expect(names('dev/app')).toEqual(['App'])
  })

  it('puts the closest group containing the folder first', () => {
    const folder = '~/Work/DevOps/ci-components/ci-data'

    expect(names('', folder)).toEqual(['ci-components', 'DevOps', 'App', 'ci-templates'])
    expect(rankGroups(groups, '', folder, 2).map(group => group.fits)).toEqual([true, true])
    expect(closestGroup(groups, folder)?.id).toBe('components')
    expect(closestGroup(groups, '/srv/api')).toBeNull()
  })
})
