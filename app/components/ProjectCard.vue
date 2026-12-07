<script setup lang="ts">
import { Code2, Pin, SquareTerminal } from 'lucide-vue-next'
import { computed } from 'vue'
import type { ProjectInsight } from '../../shared/types/insight'
import type { Project } from '../../shared/types/project'
import type { ProjectAction } from '../utils/project-menu'
import { displayPath, projectMeta } from '../utils/projects'
import { primaryStack } from '../utils/stacks'
import ProjectActionMenu from './ProjectActionMenu.vue'
import TechArt from './TechArt.vue'

const props = defineProps<{
  project: Project
  insight: ProjectInsight
  now: Date
}>()

const emit = defineEmits<{
  action: [action: ProjectAction, project: Project]
}>()

const meta = computed(() => projectMeta(props.project, props.insight.branch, props.now))
const path = computed(() => displayPath(props.project.path))
const primary = computed(() => primaryStack(props.insight.stacks))
</script>

<template>
  <article class="project-card" :class="{ pinned: project.pinned }" data-testid="project-card">
    <div class="body">
      <div class="title">
        <h3 class="name">{{ project.name }}</h3>
        <Pin v-if="project.pinned" :size="13" class="pin" aria-label="Pinned" />
        <span class="meta mono">{{ meta }}</span>
      </div>
      <p class="path mono" :title="project.path">{{ path }}</p>
      <div v-if="project.tags.length" class="tags">
        <span v-for="tag in project.tags" :key="tag" class="tag">{{ tag }}</span>
      </div>
      <div class="actions">
        <button
          type="button"
          class="action action-primary"
          :aria-label="`Open ${project.name} in VS Code`"
          title="Open in VS Code"
          @click="emit('action', 'vscode', project)"
        >
          <Code2 :size="16" />
        </button>
        <button
          type="button"
          class="action"
          :aria-label="`Open ${project.name} in Warp`"
          title="Open in Warp tab"
          @click="emit('action', 'warp-tab', project)"
        >
          <SquareTerminal :size="16" />
        </button>
        <ProjectActionMenu :project="project" align="start" @action="(action, target) => emit('action', action, target)" />
      </div>
    </div>
    <TechArt :stack="primary" class="art" />
  </article>
</template>

<style scoped>
.project-card {
  position: relative;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.project-card:hover {
  border-color: var(--color-border-strong);
  box-shadow: var(--shadow-card);
}

.project-card:has([role="menu"]) {
  z-index: 3;
}

.project-card.pinned {
  border-color: var(--color-accent-border);
}

.body {
  position: relative;
  z-index: 1;
  display: grid;
  align-content: start;
  gap: 8px;
  max-width: calc(100% - 200px);
  padding: 16px 20px;
}

.title {
  display: flex;
  align-items: baseline;
  gap: 10px;
  min-width: 0;
}

.name {
  margin: 0;
  overflow: hidden;
  font-size: 16px;
  font-weight: 650;
  letter-spacing: -0.01em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pin {
  flex: none;
  align-self: center;
  color: var(--color-accent);
}

.meta {
  flex: none;
  color: var(--color-text-subtle);
  font-size: 11.5px;
}

.path {
  margin: -2px 0 0;
  overflow: hidden;
  color: var(--color-text-muted);
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.actions {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
}

.action {
  display: inline-grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  color: var(--color-text);
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease;
}

.action:hover {
  border-color: var(--color-border-strong);
  background: var(--color-surface-hover);
}

.action-primary {
  border-color: var(--color-primary);
  background: var(--color-primary);
  color: var(--color-on-primary);
}

.action-primary:hover {
  border-color: var(--color-primary-hover);
  background: var(--color-primary-hover);
}

.art {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 360px;
  overflow: hidden;
  border-radius: 0 var(--radius-md) var(--radius-md) 0;
}

@media (width <= 900px) {
  .art {
    opacity: 0.4;
  }

  .body {
    max-width: none;
  }
}
</style>
