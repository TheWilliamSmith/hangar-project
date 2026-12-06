<script setup lang="ts">
import { Code2, SquareTerminal } from 'lucide-vue-next'
import type { Project } from '../../shared/types/project'
import type { ProjectAction } from '../utils/project-menu'
import ProjectActionMenu from './ProjectActionMenu.vue'

defineProps<{
  project: Project
}>()

const emit = defineEmits<{
  action: [action: ProjectAction, project: Project]
}>()
</script>

<template>
  <div class="quick-actions">
    <button
      type="button"
      class="icon-btn"
      :aria-label="`Open ${project.name} in VS Code`"
      title="Open in VS Code"
      @click="emit('action', 'vscode', project)"
    >
      <Code2 :size="15" />
    </button>
    <button
      type="button"
      class="icon-btn"
      :aria-label="`Open ${project.name} in Warp`"
      title="Open in Warp tab"
      @click="emit('action', 'warp-tab', project)"
    >
      <SquareTerminal :size="15" />
    </button>
    <ProjectActionMenu :project="project" @action="(action, target) => emit('action', action, target)" />
  </div>
</template>

<style scoped>
.quick-actions {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}
</style>
