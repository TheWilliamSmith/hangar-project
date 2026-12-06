export interface TreeNode<T> {
  children: T[]
}

export interface FlatNode<T> {
  node: T
  depth: number
}

export function flattenTree<T extends TreeNode<T>>(nodes: T[], depth = 0): FlatNode<T>[] {
  return nodes.flatMap(node => [{ node, depth }, ...flattenTree(node.children, depth + 1)])
}

export function flattenNodes<T extends TreeNode<T>>(nodes: T[]): T[] {
  return flattenTree(nodes).map(item => item.node)
}
