<script setup lang="ts">
import type { ProjectInsights } from '../../../../shared/types/insight'
import type { Project, ProjectNode } from '../../../../shared/types/project'
import { useSettings } from '../../../composables/settings/useSettings'
import type { ProjectAction } from '../../../types/project/menu'
import { EMPTY_INSIGHT } from '../../../utils/project/projects'
import ProjectCard from './ProjectCard.vue'

defineProps<{
  projects: ProjectNode[]
  insights: ProjectInsights
  now: Date
}>()

const { settings } = useSettings()

const emit = defineEmits<{
  action: [action: ProjectAction, project: Project]
}>()
</script>

<template>
  <div class="card-list">
    <ProjectCard
      v-for="(project, index) in projects"
      :key="project.id"
      class="rise"
      :style="{ '--i': index }"
      :project="project"
      :insight="insights[project.id] ?? EMPTY_INSIGHT"
      :shortcuts="settings.shortcuts.cards"
      :now="now"
      @action="(action, target) => emit('action', action, target)"
    />
  </div>
</template>

<style scoped>
.card-list {
  display: grid;
  gap: var(--density-list-gap);
}
</style>
