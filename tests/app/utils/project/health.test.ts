import { describe, expect, it } from 'vitest'
import { folderIssueCount, folderStateOf, healthSummary } from '../../../../app/utils/project/health'
import type { HealthReport } from '../../../../shared/types/health'

function report(overrides: Partial<HealthReport> = {}): HealthReport {
  return { status: 'ok', projectsRootReadable: true, databaseReachable: true, folders: {}, ...overrides }
}

describe('folderStateOf', () => {
  it('reads the state of a checked project', () => {
    expect(folderStateOf(report({ folders: { a: 'missing' } }), 'a')).toBe('missing')
  })

  it('knows nothing about an unchecked project or a missing report', () => {
    expect(folderStateOf(report(), 'a')).toBeNull()
    expect(folderStateOf(null, 'a')).toBeNull()
    expect(folderStateOf({ status: 'ok' } as HealthReport, 'a')).toBeNull()
  })
})

describe('folderIssueCount', () => {
  it('counts missing and unreadable folders', () => {
    expect(folderIssueCount(report({ folders: { a: 'available', b: 'missing', c: 'invalid' } }))).toBe(2)
    expect(folderIssueCount(undefined)).toBe(0)
  })
})

describe('healthSummary', () => {
  it('waits for a report', () => {
    expect(healthSummary(null)).toBeNull()
  })

  it('is healthy when every folder is found', () => {
    expect(healthSummary(report({ folders: { a: 'available' } }))).toEqual({ tone: 'success', label: 'All systems healthy' })
  })

  it('warns about missing project folders', () => {
    expect(healthSummary(report({ folders: { a: 'missing' } }))).toEqual({ tone: 'warning', label: '1 project folder missing' })
    expect(healthSummary(report({ folders: { a: 'missing', b: 'invalid' } }))).toEqual({ tone: 'warning', label: '2 project folders missing' })
  })

  it('puts the projects root and the database first', () => {
    expect(healthSummary(report({ status: 'degraded', projectsRootReadable: false, folders: { a: 'missing' } }))?.label).toBe('Check projects root')
    expect(healthSummary(report({ status: 'degraded', databaseReachable: false }))).toEqual({ tone: 'danger', label: 'Database unreachable' })
  })
})
