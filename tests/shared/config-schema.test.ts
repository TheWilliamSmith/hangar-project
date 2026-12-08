import { describe, expect, it } from 'vitest'
import { configFileSchema, importConfigSchema } from '../../shared/schemas/config'
import { MAX_CONFIG_PROJECTS } from '../../shared/types/config'
import { configFileName } from '../../shared/utils/config'

const project = {
  name: 'web',
  path: '/dev/web',
  parentPath: null,
  pinned: false,
  hideChanges: false,
  archived: false,
  tags: ['Vue'],
  links: [],
  runCommands: [],
  notes: 'Ship it\r\n',
}

const config = { app: 'hangar', version: 1, exportedAt: '2026-12-08T09:00:00.000Z', settings: {}, projects: [project] }

describe('config schema', () => {
  it('accepts an export and normalizes its fields like the project forms', () => {
    expect(configFileSchema.parse(config).projects[0]).toMatchObject({ tags: ['vue'], notes: 'Ship it' })
    expect(importConfigSchema.parse({ config })).toMatchObject({ apply: false })
  })

  it('rejects files that are not Hangar exports', () => {
    expect(configFileSchema.safeParse({ ...config, app: 'other' }).error?.issues[0]?.message).toBe('This file is not a Hangar config export')
    expect(configFileSchema.safeParse([]).error?.issues[0]?.message).toBe('This file is not a Hangar config export')
    expect(configFileSchema.safeParse({ ...config, version: 2 }).success).toBe(false)
  })

  it('rejects unsafe or duplicated projects', () => {
    expect(configFileSchema.safeParse({ ...config, projects: [{ ...project, path: 'relative' }] }).success).toBe(false)
    expect(configFileSchema.safeParse({ ...config, projects: [{ ...project, runCommands: ['pnpm dev\nrm -rf ~'] }] }).success).toBe(false)
    expect(configFileSchema.safeParse({ ...config, projects: [{ ...project, links: [{ label: 'x', url: 'javascript:alert(1)', icon: 'link' }] }] }).success).toBe(false)
    expect(configFileSchema.safeParse({ ...config, projects: [project, project] }).error?.issues[0]?.message).toBe('Each project path must appear once')
    expect(configFileSchema.safeParse({ ...config, projects: Array.from({ length: MAX_CONFIG_PROJECTS + 1 }, (_, index) => ({ ...project, path: `/dev/${index}` })) }).success).toBe(false)
  })

  it('names the export file after its date', () => {
    expect(configFileName('2026-12-08T09:00:00.000Z')).toBe('hangar-config-2026-12-08.json')
  })
})
