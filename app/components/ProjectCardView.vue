<script setup lang="ts">
import { computed } from 'vue'
import type { Project, ProjectNode } from '../../shared/types/project'
import type { ProjectStacks } from '../../shared/types/stack'
import type { ProjectAction } from '../utils/project-menu'
import { isGroup } from '../utils/projects'
import ProjectCard from './ProjectCard.vue'
import ProjectGroupSection from './ProjectGroupSection.vue'

const props = defineProps<{
  projects: ProjectNode[]
  stacks: ProjectStacks
  collapsed: Set<string>
}>()

const emit = defineEmits<{
  'action': [action: ProjectAction, project: Project]
  'toggle-group': [id: string]
}>()

const standalone = computed(() => props.projects.filter(project => !isGroup(project)))
const groups = computed(() => props.projects.filter(isGroup))

function forward(action: ProjectAction, project: Project): void {
  emit('action', action, project)
}
</script>

<template>
  <div class="cards">
    <section v-if="standalone.length" class="standalone">
      <h4 class="mono-label">Projects</h4>
      <div class="grid">
        <ProjectCard
          v-for="project in standalone"
          :key="project.id"
          :project="project"
          :stacks="stacks[project.id] ?? []"
          :parent-path="null"
          @action="forward"
        />
      </div>
    </section>

    <ProjectGroupSection
      v-for="group in groups"
      :key="group.id"
      :group="group"
      :stacks="stacks"
      :parent-path="null"
      :collapsed="collapsed"
      @action="forward"
      @toggle-group="id => emit('toggle-group', id)"
    />
  </div>
</template>

<style scoped>
.cards {
  display: grid;
  gap: 28px;
  padding: 0 12px 16px;
}

.standalone {
  display: grid;
  gap: 10px;
}

.standalone h4 {
  margin: 0;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  gap: 8px;
}
</style>
