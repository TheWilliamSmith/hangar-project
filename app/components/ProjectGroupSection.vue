<script setup lang="ts">
import { FolderTree, Pin } from 'lucide-vue-next'
import { computed } from 'vue'
import type { Project, ProjectNode } from '../../shared/types/project'
import type { ProjectAction } from '../utils/project-menu'
import { descendantIds, isGroup, relativePath } from '../utils/projects'
import ProjectActionMenu from './ProjectActionMenu.vue'
import ProjectCard from './ProjectCard.vue'

const props = defineProps<{
  group: ProjectNode
  parentPath: string | null
}>()

const emit = defineEmits<{
  action: [action: ProjectAction, project: Project]
}>()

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
      <span class="group-icon"><FolderTree :size="15" /></span>
      <h4 class="group-name">{{ group.name }}</h4>
      <Pin v-if="group.pinned" :size="12" class="pin" aria-label="Pinned" />
      <span class="group-count mono">{{ total }}</span>
      <span v-if="path !== group.name" class="group-path mono" :title="group.path">{{ path }}</span>
      <ProjectActionMenu :project="group" class="group-menu" @action="forward" />
    </header>

    <div class="group-body">
      <div v-if="leaves.length" class="grid">
        <ProjectCard
          v-for="child in leaves"
          :key="child.id"
          :project="child"
          :parent-path="group.path"
          @action="forward"
        />
      </div>
      <ProjectGroupSection
        v-for="subgroup in subgroups"
        :key="subgroup.id"
        :group="subgroup"
        :parent-path="group.path"
        @action="forward"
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
  margin-left: 12px;
  padding-left: 20px;
  border-left: 1px solid var(--color-border);
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  gap: 8px;
}
</style>
