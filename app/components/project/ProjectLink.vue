<script setup lang="ts">
import { projectPagePath } from '../../utils/project/projects'

defineProps<{
  projectId: string
  name: string
}>()
</script>

<template>
  <NuxtLink :to="projectPagePath(projectId)" class="project-link">{{ name }}</NuxtLink>
</template>

<style scoped>
.project-link {
  overflow: hidden;
  color: var(--color-text);
  font-weight: 500;
  text-decoration: none;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.project-link:hover {
  color: var(--color-accent);
}
</style>
