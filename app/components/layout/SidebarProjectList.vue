<script setup lang="ts">
import { FolderGit2 } from 'lucide-vue-next'
import type { Component } from 'vue'
import type { ProjectInsights } from '../../../shared/types/insight'
import type { Project } from '../../../shared/types/project'
import type { Shortcut } from '../../../shared/types/settings'
import { useProjectPreferences } from '../../composables/settings/useProjectPreferences'
import type { LaunchShortcut } from '../../types/project/shortcuts'
import { shortcutAriaLabel } from '../../utils/project/shortcuts'
import ProjectShortcuts from '../project/ProjectShortcuts.vue'

defineProps<{
  title: string
  icon: Component
  projects: Project[]
  empty: string
  shortcuts: Shortcut[]
  insights: ProjectInsights
}>()

const emit = defineEmits<{
  launch: [project: Project, shortcut: LaunchShortcut]
}>()

const { nameAction } = useProjectPreferences()
</script>

<template>
  <section class="section">
    <h2 class="section-title">
      <component :is="icon" :size="13" />
      {{ title }}
    </h2>
    <ul v-if="projects.length" class="items">
      <li v-for="project in projects" :key="project.id" class="item" data-testid="sidebar-project">
        <button
          type="button"
          class="item-open"
          :title="shortcutAriaLabel(nameAction, project.name, insights[project.id]?.remote ?? null)"
          @click="emit('launch', project, nameAction)"
        >
          <FolderGit2 :size="15" />
          <span class="item-name">{{ project.name }}</span>
        </button>
        <ProjectShortcuts
          :project="project"
          :shortcuts="shortcuts"
          :remote="insights[project.id]?.remote ?? null"
          variant="icon"
          class="item-actions"
          @action="(shortcut, target) => emit('launch', target, shortcut)"
        />
      </li>
    </ul>
    <p v-else class="section-empty">{{ empty }}</p>
  </section>
</template>

<style scoped>
.section {
  display: grid;
  gap: 8px;
  padding: 0 4px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 8px;
  color: var(--color-text-muted);
  font-size: 13px;
  font-weight: 500;
}

.section-empty {
  padding: 0 8px;
  color: var(--color-text-subtle);
  font-size: 13px;
}

.items {
  display: grid;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.item {
  display: flex;
  align-items: center;
  border-radius: var(--radius-sm);
}

.item:hover {
  background: var(--color-surface-hover);
}

.item-open {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 10px;
  min-width: 0;
  height: var(--density-item);
  padding: 0 8px;
  border: 0;
  background: none;
  color: var(--color-text-muted);
  text-align: left;
  cursor: pointer;
}

.item-name {
  overflow: hidden;
  color: var(--color-text);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.item-actions {
  flex: none;
  margin-right: 2px;
  opacity: 0;
}

.item:hover .item-actions,
.item-actions:focus-within {
  opacity: 1;
}
</style>
