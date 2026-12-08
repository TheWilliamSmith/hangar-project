<script setup lang="ts">
import type { ProjectActivity } from '../../../../shared/types/stats'
import { useDateFormat } from '../../../composables/settings/useDateFormat'
import { projectName } from '../../../utils/workspace/stats'
import ProjectLink from '../../project/ProjectLink.vue'
import ActivityStatusChip from './ActivityStatusChip.vue'

defineProps<{
  projects: ProjectActivity[]
  names: Map<string, string>
  now: Date
}>()

const when = useDateFormat()
</script>

<template>
  <ul v-if="projects.length" class="graves">
    <li v-for="(item, index) in projects" :key="item.projectId" class="grave rise" :style="{ '--i': index }" data-testid="grave">
      <ProjectLink :project-id="item.projectId" :name="projectName(names, item.projectId)" />
      <ActivityStatusChip :status="item.status" />
      <span class="grave-age">{{ item.lastActivityAt ? when(item.lastActivityAt, now) : 'no commit found' }}</span>
    </li>
  </ul>
  <p v-else class="muted">No dormant project. Everything is alive.</p>
</template>

<style scoped>
.graves {
  display: grid;
  margin: 0;
  padding: 0;
  list-style: none;
}

.grave {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto 110px;
  align-items: center;
  gap: 12px;
  padding: 11px 0;
  border-bottom: 1px solid var(--color-border);
  font-size: 13.5px;
}

.grave:last-child {
  border-bottom: 0;
}

.grave-age {
  color: var(--color-text-muted);
  font-size: 12.5px;
  text-align: right;
}
</style>
