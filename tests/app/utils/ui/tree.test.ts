import { describe, expect, it } from 'vitest'
import { flattenNodes, flattenTree } from '../../../../app/utils/ui/tree'

interface Item {
  id: string
  children: Item[]
}

const tree: Item[] = [
  { id: 'a', children: [{ id: 'a1', children: [{ id: 'a11', children: [] }] }] },
  { id: 'b', children: [] },
]

describe('tree utils', () => {
  it('flattens depth first with the depth of each node', () => {
    expect(flattenTree(tree).map(item => [item.node.id, item.depth])).toEqual([
      ['a', 0],
      ['a1', 1],
      ['a11', 2],
      ['b', 0],
    ])
  })

  it('skips the children of nodes that are not expanded', () => {
    expect(flattenTree(tree, item => item.id !== 'a1').map(item => item.node.id)).toEqual(['a', 'a1', 'b'])
  })

  it('returns the nodes only', () => {
    expect(flattenNodes(tree).map(item => item.id)).toEqual(['a', 'a1', 'a11', 'b'])
  })
})
