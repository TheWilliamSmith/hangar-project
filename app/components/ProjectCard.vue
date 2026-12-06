<script setup lang="ts">
import { Folder, Pin } from 'lucide-vue-next'
import { computed } from 'vue'
import type { Project } from '../../shared/types/project'
import type { StackId } from '../../shared/types/stack'
import type { ProjectAction } from '../utils/project-menu'
import { relativePath } from '../utils/projects'
import ProjectQuickActions from './ProjectQuickActions.vue'
import StackBadges from './StackBadges.vue'

const props = defineProps<{
  project: Project
  stacks: StackId[]
  parentPath: string | null
}>()

const path = computed(() => relativePath(props.project.path, props.parentPath))

const emit = defineEmits<{
  action: [action: ProjectAction, project: Project]
}>()
</script>

<template>
  <article class="project-card" :class="{ pinned: project.pinned }" data-testid="project-card">
    <div class="head">
      <Folder :size="15" class="icon" />
      <button
        type="button"
        class="name"
        :title="`Open ${project.name} in VS Code`"
        @click="emit('action', 'vscode', project)"
      >
        {{ project.name }}
      </button>
      <Pin v-if="project.pinned" :size="12" class="pin" aria-label="Pinned" />
      <ProjectQuickActions :project="project" class="menu" @action="(action, target) => emit('action', action, target)" />
    </div>
    <p v-if="path !== project.name" class="path mono" :title="project.path">{{ path }}</p>
    <StackBadges :stacks="stacks" :max="4" />
    <div v-if="project.tags.length" class="tags">
      <span v-for="tag in project.tags" :key="tag" class="tag">{{ tag }}</span>
    </div>
  </article>
</template>

<style scoped>
.project-card {
  display: grid;
  align-content: start;
  gap: 6px;
  min-width: 0;
  padding: 10px 8px 12px 14px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.project-card:hover {
  border-color: var(--color-border-strong);
  box-shadow: var(--shadow-card);
}

.project-card.pinned {
  border-color: #f8c9ab;
}

.head {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.icon {
  flex: none;
  color: var(--color-text-subtle);
}

.name {
  overflow: hidden;
  padding: 0;
  border: 0;
  background: none;
  font-weight: 550;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
}

.name:hover {
  color: var(--color-accent);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.pin {
  flex: none;
  color: var(--color-accent);
}

.menu {
  margin-left: auto;
}

.path {
  overflow: hidden;
  padding-right: 6px;
  color: var(--color-text-muted);
  font-size: 11.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
</style>
