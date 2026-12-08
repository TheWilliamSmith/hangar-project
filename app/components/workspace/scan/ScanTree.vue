<script setup lang="ts">
import { Folder, FolderTree } from 'lucide-vue-next'
import { computed } from 'vue'
import type { ScanNode } from '../../../../shared/types/scan'
import { relativePath } from '../../../utils/project/projects'
import { flattenTree } from '../../../utils/ui/tree'

const props = defineProps<{
  nodes: ScanNode[]
  root: string
  selection: Set<string>
}>()

const emit = defineEmits<{
  toggle: [node: ScanNode, checked: boolean]
}>()

const rows = computed(() => {
  const parents = new Map<string, string>()
  for (const { node } of flattenTree(props.nodes)) {
    node.children.forEach(child => parents.set(child.path, node.path))
  }
  return flattenTree(props.nodes).map(row => ({
    ...row,
    label: relativePath(row.node.path, parents.get(row.node.path) ?? props.root),
  }))
})

const MARKER_LABELS = { git: 'git', node: 'package.json' } as const

function onChange(node: ScanNode, event: Event): void {
  emit('toggle', node, (event.target as HTMLInputElement).checked)
}
</script>

<template>
  <ul class="tree">
    <li
      v-for="row in rows"
      :key="row.node.path"
      class="row"
      :class="{ existing: row.node.existingId !== null }"
      :style="{ '--depth': row.depth }"
      data-testid="scan-row"
    >
      <label class="row-label">
        <input
          type="checkbox"
          :checked="row.node.existingId === null && selection.has(row.node.path)"
          :disabled="row.node.existingId !== null"
          :aria-label="`Import ${row.node.name}`"
          @change="onChange(row.node, $event)"
        >
        <span class="icon" :class="{ group: row.node.children.length > 0 }">
          <FolderTree v-if="row.node.children.length > 0" :size="14" />
          <Folder v-else :size="14" />
        </span>
        <span class="name">{{ row.node.name }}</span>
        <span v-if="row.label !== row.node.name" class="path mono" :title="row.node.path">{{ row.label }}</span>
      </label>
      <div class="meta">
        <span v-for="marker in row.node.markers" :key="marker" class="tag">{{ MARKER_LABELS[marker] }}</span>
        <span v-if="row.node.children.length > 0" class="tag group-tag">group · {{ row.node.children.length }}</span>
        <span v-if="row.node.existingId !== null" class="status">In Hangar</span>
      </div>
    </li>
  </ul>
</template>

<style scoped>
.tree {
  margin: 0;
  padding: 0;
  list-style: none;
}

.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 46px;
  padding: 0 12px 0 calc(12px + var(--depth) * 26px);
  border-top: 1px solid var(--color-border);
}

.row:hover {
  background: var(--color-surface-muted);
}

.row-label {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 10px;
  min-width: 0;
  cursor: pointer;
}

.row-label input {
  flex: none;
  accent-color: var(--color-accent);
}

.existing .row-label {
  cursor: default;
}

.existing .name {
  color: var(--color-text-muted);
}

.icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 7px;
  background: var(--color-surface-muted);
  color: var(--color-text-muted);
}

.icon.group {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.name {
  font-weight: 500;
  white-space: nowrap;
}

.path {
  overflow: hidden;
  color: var(--color-text-subtle);
  font-size: 11.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.meta {
  display: flex;
  flex: none;
  align-items: center;
  gap: 4px;
}

.group-tag {
  border-color: var(--color-accent-border);
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.status {
  margin-left: 4px;
  color: var(--color-success);
  font-size: 12px;
  font-weight: 500;
}
</style>
