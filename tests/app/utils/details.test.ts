import { describe, expect, it } from 'vitest'
import { counted, dependencySummary, FILE_LABELS, packageTitle } from '../../../app/utils/details'
import { PROJECT_FILES, type PackageManifest } from '../../../shared/types/details'

const manifest: PackageManifest = {
  name: 'hangar',
  version: '1.2.0',
  description: null,
  packageManager: null,
  node: null,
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
