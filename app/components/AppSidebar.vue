<script setup lang="ts">
import { FolderGit2, FolderSearch, LayoutGrid, Pin, Warehouse } from 'lucide-vue-next'
import { computed } from 'vue'
import { flattenProjects } from '../utils/projects'

const { projects } = useProjects()
const { health } = useHealth()

const total = computed(() => flattenProjects(projects.value).length)
const pinned = computed(() => flattenProjects(projects.value).filter(project => project.pinned))
const rootReady = computed(() => health.value?.projectsRootReadable === true)
</script>

<template>
  <aside class="sidebar">
    <div class="brand">
      <span class="brand-mark"><Warehouse :size="16" :stroke-width="2.25" /></span>
      <span class="brand-name">hangar</span>
    </div>

    <nav class="nav">
      <NuxtLink to="/" class="nav-item" exact-active-class="active">
        <LayoutGrid :size="17" />
        <span>Projects</span>
        <span class="nav-count mono">{{ total }}</span>
      </NuxtLink>
      <NuxtLink to="/import" class="nav-item" active-class="active">
        <FolderSearch :size="17" />
        <span>Import</span>
      </NuxtLink>
    </nav>

    <section class="section">
      <h2 class="section-title">
        <Pin :size="13" />
        Pinned
      </h2>
      <ul v-if="pinned.length" class="pinned">
        <li v-for="project in pinned" :key="project.id" class="pinned-item">
          <FolderGit2 :size="15" />
          <span class="pinned-name">{{ project.name }}</span>
        </li>
      </ul>
      <p v-else class="section-empty">Pin a project to keep it here.</p>
    </section>

    <div class="root-card">
      <div class="root-head">
        <span class="root-title">Projects root</span>
        <span class="root-dot" :class="{ ready: rootReady }" />
      </div>
      <p class="root-state mono">{{ rootReady ? 'Mounted read-only' : 'Not available' }}</p>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding: 12px 8px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 8px;
}

.brand-mark {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  background: var(--color-accent);
  color: #fff;
}

.brand-name {
  font-size: 17px;
  font-weight: 650;
  letter-spacing: -0.01em;
}

.nav {
  display: grid;
  gap: 2px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 38px;
  padding: 0 12px;
  border-radius: var(--radius-md);
  color: var(--color-text);
  font-weight: 500;
  text-decoration: none;
}

.nav-item:hover {
  background: var(--color-surface-hover);
}

.nav-item.active {
  background: var(--color-surface);
  box-shadow: var(--shadow-card);
}

.nav-count {
  margin-left: auto;
  color: var(--color-text-subtle);
}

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

.pinned {
  display: grid;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.pinned-item {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 34px;
  padding: 0 8px;
  border-radius: var(--radius-sm);
  color: var(--color-text-muted);
}

.pinned-name {
  overflow: hidden;
  color: var(--color-text);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.root-card {
  display: grid;
  gap: 4px;
  margin-top: auto;
  padding: 14px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
}

.root-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.root-title {
  font-weight: 600;
}

.root-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-danger);
}

.root-dot.ready {
  background: var(--color-success);
}

.root-state {
  color: var(--color-text-muted);
}
</style>
