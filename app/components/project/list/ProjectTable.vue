<script setup lang="ts">
import { Folder, FolderTree, Pin } from 'lucide-vue-next'
import { computed } from 'vue'
import type { ProjectInsights } from '../../../../shared/types/insight'
import type { Project, ProjectNode } from '../../../../shared/types/project'
import { useListSelection } from '../../../composables/project/useListSelection'
import { useDateFormat } from '../../../composables/settings/useDateFormat'
import { useProjectPreferences } from '../../../composables/settings/useProjectPreferences'
import { useSettings } from '../../../composables/settings/useSettings'
import type { ProjectAction } from '../../../types/project/menu'
import { descendantIds, EMPTY_INSIGHT, isArchived } from '../../../utils/project/projects'
import { shortcutAriaLabel } from '../../../utils/project/shortcuts'
import { formatDateTime } from '../../../utils/ui/format'
import { flattenTree } from '../../../utils/ui/tree'
import GroupToggle from '../../ui/GroupToggle.vue'
import ArchivedBadge from '../ArchivedBadge.vue'
import ProjectActionMenu from '../ProjectActionMenu.vue'
import ProjectFolderBadge from '../ProjectFolderBadge.vue'
import ProjectShortcuts from '../ProjectShortcuts.vue'
import StackBadges from '../StackBadges.vue'
import TagChip from '../TagChip.vue'

const props = withDefaults(defineProps<{
  projects: ProjectNode[]
  insights: ProjectInsights
  collapsed: Set<string>
  now: Date
  insightsLoading?: boolean
}>(), {
  insightsLoading: false,
})

const emit = defineEmits<{
  'action': [action: ProjectAction, project: Project]
  'toggle-group': [id: string]
}>()

const { settings } = useSettings()
const { isSelected } = useListSelection()
const { details, nameAction } = useProjectPreferences()
const when = useDateFormat()
const shown = computed(() => new Set(details.value))
const actionsWidth = computed(() => `${(settings.value.shortcuts.table.length + 1) * 32 + 20}px`)

const rows = computed(() => flattenTree(props.projects, node => !props.collapsed.has(node.id)))
</script>

<template>
  <table class="table">
    <thead>
      <tr>
        <th class="mono-label col-project">Project</th>
        <th v-if="shown.has('path')" class="mono-label col-folder">Folder</th>
        <th v-if="shown.has('stack')" class="mono-label col-stack">Stack</th>
        <th v-if="shown.has('tags')" class="mono-label">Tags</th>
        <th v-if="shown.has('opened')" class="mono-label col-opened">Opened</th>
        <th :style="{ width: actionsWidth }"><span class="sr-only">Actions</span></th>
      </tr>
    </thead>
    <tbody>
      <tr
        v-for="(row, index) in rows"
        :key="row.node.id"
        class="rise"
        :class="{ nested: row.depth > 0, archived: isArchived(row.node), selected: isSelected(row.node.id) }"
        :style="{ '--depth': row.depth, '--i': index }"
        :data-project-id="row.node.id"
        data-testid="project-row"
      >
        <td>
          <div class="name">
            <GroupToggle
              v-if="row.node.children.length > 0"
              :name="row.node.name"
              :expanded="!collapsed.has(row.node.id)"
              @toggle="emit('toggle-group', row.node.id)"
            />
            <span v-else class="toggle-spacer" />
            <span class="name-icon" :class="{ group: row.node.children.length > 0 }">
              <FolderTree v-if="row.node.children.length > 0" :size="15" />
              <Folder v-else :size="15" />
            </span>
            <button
              type="button"
              class="name-text"
              :title="shortcutAriaLabel(nameAction, row.node.name, (insights[row.node.id] ?? EMPTY_INSIGHT).remote)"
              @click="emit('action', nameAction, row.node)"
            >
              {{ row.node.name }}
            </button>
            <Pin v-if="row.node.pinned" :size="13" class="pin" aria-label="Pinned" />
            <ArchivedBadge v-if="row.node.archivedAt" :archived-at="row.node.archivedAt" />
            <span v-if="row.node.children.length > 0" class="count mono">{{ descendantIds(row.node).length }}</span>
          </div>
        </td>
        <td v-if="shown.has('path')">
          <div class="folder">
            <ProjectFolderBadge :project-id="row.node.id" compact />
            <span class="path mono" :title="row.node.path">{{ row.node.path }}</span>
          </div>
        </td>
        <td v-if="shown.has('stack')">
          <span v-if="insightsLoading && !insights[row.node.id]" class="skeleton stack-skeleton" data-testid="skeleton" />
          <StackBadges v-else :stacks="(insights[row.node.id] ?? EMPTY_INSIGHT).stacks" :max="2" nowrap class="fade-in" />
        </td>
        <td v-if="shown.has('tags')">
          <div class="tags">
            <TagChip v-for="tag in row.node.tags" :key="tag" :tag="tag" />
          </div>
        </td>
        <td v-if="shown.has('opened')" class="updated mono" :title="row.node.lastOpenedAt ? formatDateTime(row.node.lastOpenedAt) : undefined">
          {{ row.node.lastOpenedAt ? when(row.node.lastOpenedAt, now) : 'never' }}
        </td>
        <td>
          <div class="actions">
            <ProjectShortcuts
              :project="row.node"
              :shortcuts="settings.shortcuts.table"
              :remote="(insights[row.node.id] ?? EMPTY_INSIGHT).remote"
              variant="icon"
              @action="(shortcut, project) => emit('action', shortcut, project)"
            />
            <ProjectActionMenu
              :project="row.node"
              :remote="(insights[row.node.id] ?? EMPTY_INSIGHT).remote"
              @action="(action, project) => emit('action', action, project)"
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

.col-project {
  width: 26%;
}

.col-folder {
  width: 20%;
}

.col-stack {
  width: 200px;
}

.col-opened {
  width: 110px;
}

td {
  height: var(--density-row);
  padding: 0 12px;
  border-top: 1px solid var(--color-border);
  vertical-align: middle;
}

tr:hover td {
  background: var(--color-surface-muted);
}

tr.selected td {
  background: var(--color-accent-soft);
}

tr.selected td:first-child {
  box-shadow: inset 3px 0 0 var(--color-accent);
}

.archived .name-text,
.archived .path {
  color: var(--color-text-subtle);
}

.name {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.toggle-spacer {
  flex: none;
  width: 20px;
}

.nested .name {
  position: relative;
  padding-left: calc(var(--depth) * 26px);
}

.nested .name::before {
  content: "";
  position: absolute;
  top: calc(var(--density-row) / -2);
  left: calc(var(--depth) * 26px - 16px);
  width: 12px;
  height: calc(var(--density-row) / 2 + 9px);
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
  padding: 0;
  border: 0;
  background: none;
  font-weight: 500;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
}

.name-text:hover {
  color: var(--color-accent);
  text-decoration: underline;
  text-underline-offset: 3px;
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

.folder {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.path {
  min-width: 0;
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
}

.stack-skeleton {
  width: 92px;
  height: 20px;
  border-radius: 999px;
}

.fade-in {
  animation: fade-in var(--duration-slow) ease backwards;
}

@keyframes fade-in {
  from {
    opacity: 0;
  }
}
</style>
