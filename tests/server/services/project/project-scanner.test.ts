import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createProjectScanner } from '../../../../server/services/project/project-scanner'
import type { ScanNode } from '../../../../shared/types/scan'
import { createScanRoot, type ScanRootFixture } from '../../../helpers/scan-root'

function outline(nodes: ScanNode[]): unknown[] {
  return nodes.map(node => (node.children.length ? { [node.name]: outline(node.children) } : node.name))
}

describe('createProjectScanner', () => {
  let fixture: ScanRootFixture

  beforeAll(async () => {
    fixture = await createScanRoot()
  })

  afterAll(async () => {
    await fixture.dispose()
  })

  it('detects projects and groups them by folder', async () => {
    const result = await createProjectScanner(fixture.root).scan()

    expect(result.root).toBe(fixture.root)
    expect(result.truncated).toBe(false)
    expect(outline(result.nodes)).toEqual([{ group: ['api', 'web'] }, 'mono', 'only', 'solo', 'worktree'])
  })

  it('does not look inside a project', async () => {
    const { nodes } = await createProjectScanner(fixture.root).scan()

    expect(nodes.find(node => node.name === 'mono')).toMatchObject({ markers: ['git', 'node'], children: [] })
    expect(nodes.find(node => node.name === 'solo')?.children).toEqual([])
  })

  it('ignores dependency, system, hidden and symlinked folders', async () => {
    const { nodes } = await createProjectScanner(fixture.root).scan()
    const names = JSON.stringify(nodes)

    expect(names).not.toContain('dependency')
    expect(names).not.toContain('tool')
    expect(names).not.toContain('secret')
    expect(names).not.toContain('Caches')
  })

  it('reports markers and canonical paths', async () => {
    const { nodes } = await createProjectScanner(fixture.root).scan()
    const group = nodes.find(node => node.name === 'group')

    expect(group).toMatchObject({ path: fixture.dir('group'), markers: [], existingId: null })
    expect(group?.children.map(child => [child.name, child.markers])).toEqual([
      ['api', ['node']],
      ['web', ['git', 'node']],
    ])
    expect(nodes.find(node => node.name === 'worktree')?.markers).toEqual(['git'])
    expect(nodes.find(node => node.name === 'only')?.path).toBe(fixture.dir('single', 'wrapper', 'only'))
  })

  it('stops at the maximum depth', async () => {
    const { nodes } = await createProjectScanner(fixture.root, { maxDepth: 5, maxDirectories: 5000 }).scan()

    expect(nodes.map(node => node.name)).toContain('d')
  })

  it('flags a truncated scan', async () => {
    const result = await createProjectScanner(fixture.root, { maxDepth: 4, maxDirectories: 3 }).scan()

    expect(result.truncated).toBe(true)
  })

  it('rejects a missing projects root', async () => {
    await expect(createProjectScanner(fixture.dir('missing')).scan()).rejects.toMatchObject({ kind: 'invalid_path' })
    await expect(createProjectScanner('').scan()).rejects.toMatchObject({ kind: 'invalid_path' })
  })
})
