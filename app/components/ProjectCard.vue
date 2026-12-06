<script setup lang="ts">
import { Code2, Pin, SquareTerminal } from 'lucide-vue-next'
import { computed } from 'vue'
import type { ProjectInsight } from '../../shared/types/insight'
import type { Project } from '../../shared/types/project'
import type { ProjectAction } from '../utils/project-menu'
import { displayPath, projectMeta } from '../utils/projects'
import { primaryStack } from '../utils/stacks'
import ProjectActionMenu from './ProjectActionMenu.vue'
import StackBadges from './StackBadges.vue'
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
      <div v-if="insight.stacks.length || project.tags.length" class="badges">
        <StackBadges :stacks="insight.stacks" :max="5" variant="chip" />
        <span v-for="tag in project.tags" :key="tag" class="tag">{{ tag }}</span>
      </div>
      <div class="actions">
        <button
          type="button"
          class="btn btn-primary"
          :aria-label="`Open ${project.name} in VS Code`"
          @click="emit('action', 'vscode', project)"
        >
          <Code2 :size="16" />
          Open in VS Code
        </button>
        <button
          type="button"
          class="btn"
          :aria-label="`Open ${project.name} in Warp`"
          @click="emit('action', 'warp-tab', project)"
        >
          <SquareTerminal :size="16" />
          Warp
        </button>
        <ProjectActionMenu :project="project" @action="(action, target) => emit('action', action, target)" />
      </div>
    </div>
    <TechArt :stack="primary" class="art" />
  </article>
</template>

<style scoped>
.project-card {
  position: relative;
  overflow: hidden;
  min-height: 156px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  container-type: inline-size;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.project-card:hover {
  border-color: var(--color-border-strong);
  box-shadow: var(--shadow-card);
}

.project-card.pinned {
  border-color: #f8c9ab;
}

.body {
  position: relative;
  z-index: 1;
  display: grid;
  align-content: start;
  gap: 10px;
  max-width: calc(100% - 300px);
  padding: 20px 24px;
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
  font-size: 18px;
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
  font-size: 12px;
}

.path {
  margin: -4px 0 0;
  overflow: hidden;
  color: var(--color-text-muted);
  font-size: 12.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 2px;
}

.art {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
}

@container (max-width: 760px) {
  .art {
    opacity: 0.3;
  }

  .body {
    max-width: none;
  }
}
</style>
