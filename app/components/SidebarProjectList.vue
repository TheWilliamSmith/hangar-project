<script setup lang="ts">
import { Code2, FolderGit2, SquareTerminal } from 'lucide-vue-next'
import type { Component } from 'vue'
import type { OpenTarget } from '../../shared/types/launch'
import type { Project } from '../../shared/types/project'

defineProps<{
  title: string
  icon: Component
  projects: Project[]
  empty: string
}>()

const emit = defineEmits<{
  launch: [project: Project, target: OpenTarget]
}>()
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
          :title="`Open ${project.name} in VS Code`"
          @click="emit('launch', project, 'vscode')"
        >
          <FolderGit2 :size="15" />
          <span class="item-name">{{ project.name }}</span>
        </button>
        <button
          type="button"
          class="item-action"
          :aria-label="`Open ${project.name} in VS Code`"
          title="Open in VS Code"
          @click="emit('launch', project, 'vscode')"
        >
          <Code2 :size="14" />
        </button>
        <button
          type="button"
          class="item-action"
          :aria-label="`Open ${project.name} in Warp`"
          title="Open in Warp tab"
          @click="emit('launch', project, 'warp-tab')"
        >
          <SquareTerminal :size="14" />
        </button>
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
  height: 34px;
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

.item-action {
  display: grid;
  flex: none;
  place-items: center;
  width: 28px;
  height: 28px;
  margin-right: 3px;
  border: 0;
  border-radius: 6px;
  background: none;
  color: var(--color-text-muted);
  opacity: 0;
  cursor: pointer;
}

.item:hover .item-action,
.item-action:focus-visible {
  opacity: 1;
}

.item-action:hover {
  background: var(--color-surface);
  color: var(--color-text);
}
</style>
