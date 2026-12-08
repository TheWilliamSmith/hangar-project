<script setup lang="ts">
import { computed } from 'vue'
import type { ProjectInsights } from '../../../../shared/types/insight'
import type { Project, ProjectNode } from '../../../../shared/types/project'
import type { ProjectAction } from '../../../types/project/menu'
import { cardGroups } from '../../../utils/project/projects'
import ProjectCardGroup from './ProjectCardGroup.vue'

const props = defineProps<{
  projects: ProjectNode[]
  insights: ProjectInsights
  collapsed: Set<string>
  now: Date
}>()

const emit = defineEmits<{
  'action': [action: ProjectAction, project: Project]
  'toggle-group': [id: string]
}>()

const groups = computed(() => cardGroups(props.projects))
</script>

<template>
  <div class="cards">
    <ProjectCardGroup
      v-for="entry in groups"
      :key="entry.group?.id ?? 'standalone'"
      :entry="entry"
      :insights="insights"
      :collapsed="collapsed"
      :now="now"
      :level="0"
      class="block"
      @action="(action, project) => emit('action', action, project)"
      @toggle-group="id => emit('toggle-group', id)"
    />
  </div>
</template>

<style scoped>
.cards {
  display: grid;
  gap: 14px;
  padding: 0 12px 16px;
}

.block + .block {
  padding-top: 14px;
  border-top: 1px solid var(--color-border);
}
</style>
