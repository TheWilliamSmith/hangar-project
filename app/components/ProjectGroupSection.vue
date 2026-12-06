<script setup lang="ts">
import { FolderTree, Pin } from 'lucide-vue-next'
import { computed } from 'vue'
import type { Project, ProjectNode } from '../../shared/types/project'
import type { ProjectInsights } from '../../shared/types/insight'
import type { ProjectAction } from '../utils/project-menu'
import { descendantIds, EMPTY_INSIGHT, isGroup, relativePath } from '../utils/projects'
import GroupToggle from './GroupToggle.vue'
import ProjectCard from './ProjectCard.vue'
import ProjectQuickActions from './ProjectQuickActions.vue'
import StackBadges from './StackBadges.vue'

const props = defineProps<{
  group: ProjectNode
  insights: ProjectInsights
  parentPath: string | null
  collapsed: Set<string>
  now: Date
}>()

const emit = defineEmits<{
  'action': [action: ProjectAction, project: Project]
  'toggle-group': [id: string]
}>()

const expanded = computed(() => !props.collapsed.has(props.group.id))

const leaves = computed(() => props.group.children.filter(child => !isGroup(child)))
const subgroups = computed(() => props.group.children.filter(isGroup))
const total = computed(() => descendantIds(props.group).length)
const path = computed(() => relativePath(props.group.path, props.parentPath))

function forward(action: ProjectAction, project: Project): void {
  emit('action', action, project)
}
</script>

<template>
  <section class="group" data-testid="project-group">
    <header class="group-head">
      <GroupToggle :name="group.name" :expanded="expanded" @toggle="emit('toggle-group', group.id)" />
      <span class="group-icon"><FolderTree :size="15" /></span>
      <h4 class="group-name">
        <button type="button" :title="`Open ${group.name} in VS Code`" @click="forward('vscode', group)">
          {{ group.name }}
        </button>
      </h4>
      <Pin v-if="group.pinned" :size="12" class="pin" aria-label="Pinned" />
      <span class="group-count mono">{{ total }}</span>
      <span v-if="path !== group.name" class="group-path mono" :title="group.path">{{ path }}</span>
      <StackBadges :stacks="(insights[group.id] ?? EMPTY_INSIGHT).stacks" />
      <ProjectQuickActions :project="group" class="group-menu" @action="forward" />
    </header>

    <div v-if="expanded" class="group-body">
      <div v-if="leaves.length" class="list">
        <ProjectCard
          v-for="child in leaves"
          :key="child.id"
          :project="child"
          :insight="insights[child.id] ?? EMPTY_INSIGHT"
          :now="now"
          @action="forward"
        />
      </div>
      <ProjectGroupSection
        v-for="subgroup in subgroups"
        :key="subgroup.id"
        :group="subgroup"
        :insights="insights"
        :parent-path="group.path"
        :now="now"
        :collapsed="collapsed"
        @action="forward"
        @toggle-group="id => emit('toggle-group', id)"
      />
    </div>
  </section>
</template>

<style scoped>
.group {
  display: grid;
  gap: 10px;
}

.group-head {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.group-icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: var(--radius-sm);
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.group-name {
  margin: 0;
  overflow: hidden;
  font-size: 14px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.group-name button {
  padding: 0;
  border: 0;
  background: none;
  font-weight: inherit;
  cursor: pointer;
}

.group-name button:hover {
  color: var(--color-accent);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.pin {
  flex: none;
  color: var(--color-accent);
}

.group-count {
  flex: none;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--color-surface-hover);
  color: var(--color-text-muted);
  font-size: 11px;
}

.group-path {
  overflow: hidden;
  color: var(--color-text-subtle);
  font-size: 11.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.group-menu {
  margin-left: auto;
}

.group-body {
  display: grid;
  gap: 16px;
  margin-left: 9px;
  padding-left: 20px;
  border-left: 1px solid var(--color-border);
}

.list {
  display: grid;
  gap: 10px;
}
</style>
