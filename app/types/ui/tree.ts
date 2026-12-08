export interface TreeNode<T> {
  children: T[]
}

export interface FlatNode<T> {
  node: T
  depth: number
}
