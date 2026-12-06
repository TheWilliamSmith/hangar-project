<script setup lang="ts">
import { computed } from 'vue'
import type { ProjectInsights } from '../../shared/types/insight'
import type { Project, ProjectNode } from '../../shared/types/project'
import type { ProjectAction } from '../utils/project-menu'
import { cardSections, EMPTY_INSIGHT, type CardSection } from '../utils/projects'
import GroupToggle from './GroupToggle.vue'
import ProjectCard from './ProjectCard.vue'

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

const sections = computed(() => cardSections(props.projects))

function expanded(section: CardSection): boolean {
  return !section.group || !props.collapsed.has(section.group.id)
}

function toggle(section: CardSection): void {
  if (section.group) {
    emit('toggle-group', section.group.id)
  }
}
</script>

<template>
  <div class="cards">
    <section
      v-for="section in sections"
      :key="section.group?.id ?? 'standalone'"
      class="section"
      data-testid="card-section"
    >
      <header class="section-head" :class="{ toggleable: section.group }" @click="toggle(section)">
        <GroupToggle
          v-if="section.group"
          :name="section.group.name"
          :expanded="expanded(section)"
          @toggle="toggle(section)"
        />
        <h4 class="section-title">
          <template v-for="(segment, index) in section.trail" :key="index">
            <span v-if="index" class="separator">/</span>
            <span :class="index === section.trail.length - 1 ? 'current' : 'parent'">{{ segment }}</span>
          </template>
        </h4>
        <span class="section-count mono">{{ section.projects.length }}</span>
      </header>

      <div v-if="expanded(section)" class="list">
        <ProjectCard
          v-for="project in section.projects"
          :key="project.id"
          :project="project"
          :insight="insights[project.id] ?? EMPTY_INSIGHT"
          :now="now"
          @action="(action, target) => emit('action', action, target)"
        />
      </div>
    </section>
  </div>
</template>

<style scoped>
.cards {
  display: grid;
  gap: 22px;
  padding: 0 12px 16px;
}

.section {
  display: grid;
  gap: 10px;
}

.section-head {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  user-select: none;
}

.section-head.toggleable {
  cursor: pointer;
}

.section-title {
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin: 0;
  overflow: hidden;
  font-size: 13.5px;
  font-weight: 500;
  white-space: nowrap;
}

.parent,
.separator {
  color: var(--color-text-subtle);
}

.current {
  overflow: hidden;
  color: var(--color-text);
  font-weight: 650;
  text-overflow: ellipsis;
}

.section-count {
  flex: none;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--color-surface-hover);
  color: var(--color-text-muted);
  font-size: 11px;
}

.list {
  display: grid;
  gap: 8px;
}
</style>
