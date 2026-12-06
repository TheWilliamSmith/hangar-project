<script setup lang="ts">
import { Folder, FolderTree, Pencil, Pin, PinOff, Trash2 } from 'lucide-vue-next'
import { computed } from 'vue'
import type { Project, ProjectNode } from '../../shared/types/project'
import type { ActionMenuItem } from '../types/action-menu'
import { formatRelativeTime } from '../utils/projects'
import ActionMenu from './ActionMenu.vue'

interface Row {
  project: Project
  nested: boolean
  childCount: number
}

const props = defineProps<{
  projects: ProjectNode[]
  now: Date
}>()

const emit = defineEmits<{
  'toggle-pin': [project: Project]
  'edit': [project: Project]
  'remove': [project: Project]
}>()

const rows = computed<Row[]>(() =>
  props.projects.flatMap(node => [
    { project: node, nested: false, childCount: node.children.length },
    ...node.children.map(child => ({ project: child, nested: true, childCount: 0 })),
  ]),
)

function menuItems(project: Project): ActionMenuItem[] {
  return [
    project.pinned
      ? { key: 'toggle-pin', label: 'Unpin', icon: PinOff }
      : { key: 'toggle-pin', label: 'Pin', icon: Pin },
    { key: 'edit', label: 'Edit', icon: Pencil },
    { key: 'remove', label: 'Delete', icon: Trash2, danger: true },
  ]
}

function onSelect(project: Project, key: string): void {
  if (key === 'toggle-pin') {
    emit('toggle-pin', project)
  }
  else if (key === 'edit') {
    emit('edit', project)
  }
  else if (key === 'remove') {
    emit('remove', project)
  }
}
</script>

<template>
  <table class="table">
    <thead>
      <tr>
        <th class="mono-label">Project</th>
        <th class="mono-label">Folder</th>
        <th class="mono-label">Tags</th>
        <th class="mono-label">Updated</th>
        <th><span class="sr-only">Actions</span></th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="row in rows" :key="row.project.id" :class="{ nested: row.nested }" data-testid="project-row">
        <td>
          <div class="name">
            <span class="name-icon" :class="{ group: row.childCount > 0 }">
              <FolderTree v-if="row.childCount > 0" :size="15" />
              <Folder v-else :size="15" />
            </span>
            <span class="name-text">{{ row.project.name }}</span>
            <Pin v-if="row.project.pinned" :size="13" class="pin" aria-label="Pinned" />
            <span v-if="row.childCount > 0" class="count mono">{{ row.childCount }}</span>
          </div>
        </td>
        <td class="path mono" :title="row.project.path">{{ row.project.path }}</td>
        <td>
          <div class="tags">
            <span v-for="tag in row.project.tags" :key="tag" class="tag">{{ tag }}</span>
          </div>
        </td>
        <td class="updated mono">{{ formatRelativeTime(row.project.updatedAt, now) }}</td>
        <td>
          <div class="actions">
            <ActionMenu
              :label="`Actions for ${row.project.name}`"
              :items="menuItems(row.project)"
              @select="key => onSelect(row.project, key)"
            />
          </div>
        </td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
.table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

th {
  padding: 0 12px 10px;
  text-align: left;
  font-weight: 400;
}

th:nth-child(1) {
  width: 28%;
}

th:nth-child(2) {
  width: 36%;
}

th:nth-child(4) {
  width: 110px;
}

th:nth-child(5) {
  width: 56px;
}

td {
  height: 54px;
  padding: 0 12px;
  border-top: 1px solid var(--color-border);
  vertical-align: middle;
}

tr:hover td {
  background: var(--color-surface-muted);
}

.name {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.nested .name {
  position: relative;
  padding-left: 26px;
}

.nested .name::before {
  content: "";
  position: absolute;
  top: -27px;
  left: 13px;
  width: 9px;
  height: 36px;
  border-bottom: 1px solid var(--color-border-strong);
  border-left: 1px solid var(--color-border-strong);
  border-bottom-left-radius: 6px;
}

.name-icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: var(--radius-sm);
  background: var(--color-surface-muted);
  color: var(--color-text-muted);
}

.name-icon.group {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.name-text {
  overflow: hidden;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pin {
  flex: none;
  color: var(--color-accent);
}

.count {
  flex: none;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--color-surface-hover);
  color: var(--color-text-muted);
  font-size: 11px;
}

.path {
  overflow: hidden;
  color: var(--color-text-muted);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.updated {
  color: var(--color-text-subtle);
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 2px;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
</style>
