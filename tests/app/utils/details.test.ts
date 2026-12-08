import { describe, expect, it } from 'vitest'
import { counted, dependencySummary, FILE_LABELS, nodeVersionConflict, packageTitle } from '../../../app/utils/details'
import { PROJECT_FILES, type PackageManifest } from '../../../shared/types/details'

const manifest: PackageManifest = {
  name: 'hangar',
  version: '1.2.0',
  description: null,
  packageManager: null,
  node: null,
  volta: null,
  homepage: null,
  bugs: null,
  scripts: [],
  dependencies: 1,
  devDependencies: 4,
}

describe('details utils', () => {
  it('labels every project file', () => {
    expect(PROJECT_FILES.every(file => FILE_LABELS[file].length > 0)).toBe(true)
  })

  it('pluralizes counts', () => {
    expect(counted(1, 'script', 'scripts')).toBe('1 script')
    expect(counted(0, 'script', 'scripts')).toBe('0 scripts')
  })

  it('titles the package from its name and version', () => {
    expect(packageTitle(manifest)).toBe('hangar@1.2.0')
    expect(packageTitle({ ...manifest, version: null })).toBe('hangar')
    expect(packageTitle({ ...manifest, name: null })).toBe('1.2.0')
    expect(packageTitle({ ...manifest, name: null, version: null })).toBeNull()
  })

  it('summarizes dependencies', () => {
    expect(dependencySummary(manifest)).toBe('1 dependency · 4 dev dependencies')
  })
})

describe('nodeVersionConflict', () => {
  it('accepts versions that agree', () => {
    expect(nodeVersionConflict([{ source: '.nvmrc', version: '24' }, { source: '.tool-versions', version: '24.1.0' }])).toBe(false)
    expect(nodeVersionConflict([{ source: '.nvmrc', version: 'v24.1.0' }, { source: 'volta', version: '24.1.0' }])).toBe(false)
  })

  it('flags pinned versions that disagree', () => {
    expect(nodeVersionConflict([{ source: '.nvmrc', version: '22' }, { source: '.node-version', version: '24.1.0' }])).toBe(true)
    expect(nodeVersionConflict([{ source: '.nvmrc', version: '24.1' }, { source: 'volta', version: '24.10.0' }])).toBe(true)
  })

  it('leaves engines ranges and aliases out of the comparison', () => {
    expect(nodeVersionConflict([{ source: '.nvmrc', version: '22' }, { source: 'engines', version: '>=24' }])).toBe(false)
    expect(nodeVersionConflict([{ source: '.nvmrc', version: 'lts/iron' }, { source: 'volta', version: '24.1.0' }])).toBe(false)
  })
})
