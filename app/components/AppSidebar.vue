<script setup lang="ts">
import { Clock, FolderSearch, LayoutGrid, Pin, Search, Warehouse } from 'lucide-vue-next'
import { computed } from 'vue'
import { flattenProjects } from '../utils/projects'
import { recentProjects } from '../utils/search'
import SidebarProjectList from './SidebarProjectList.vue'
import ThemeSwitcher from './ThemeSwitcher.vue'

const RECENT_LIMIT = 5

const { projects } = useProjects()
const { health } = useHealth()
const { open } = useLauncher()
const palette = useCommandPalette()

const all = computed(() => flattenProjects(projects.value))
const pinned = computed(() => all.value.filter(project => project.pinned))
const recent = computed(() => recentProjects(all.value, RECENT_LIMIT))
const rootReady = computed(() => health.value?.projectsRootReadable === true)
</script>

<template>
  <aside class="sidebar">
    <div class="brand">
      <span class="brand-mark"><Warehouse :size="16" :stroke-width="2.25" /></span>
      <span class="brand-name">hangar</span>
    </div>

    <button type="button" class="search" @click="palette.open">
      <Search :size="15" />
      <span>Search projects</span>
      <span class="search-keys"><kbd class="kbd">⌘</kbd><kbd class="kbd">K</kbd></span>
    </button>

    <nav class="nav">
      <NuxtLink to="/" class="nav-item" exact-active-class="active">
        <LayoutGrid :size="17" />
        <span>Projects</span>
        <span class="nav-count mono">{{ all.length }}</span>
      </NuxtLink>
      <NuxtLink to="/import" class="nav-item" active-class="active">
        <FolderSearch :size="17" />
        <span>Import</span>
      </NuxtLink>
    </nav>

    <SidebarProjectList title="Pinned" :icon="Pin" :projects="pinned" empty="Pin a project to keep it here." @launch="open" />
    <SidebarProjectList title="Recent" :icon="Clock" :projects="recent" empty="Projects you open show up here." @launch="open" />

    <div class="footer">
      <ThemeSwitcher />
      <div class="root-card">
      <div class="root-head">
        <span class="root-title">Projects root</span>
        <span class="root-dot" :class="{ ready: rootReady }" />
      </div>
      <p class="root-state mono">{{ rootReady ? 'Mounted read-only' : 'Not available' }}</p>
      </div>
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

.search {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 38px;
  margin-top: -8px;
  padding: 0 10px 0 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  color: var(--color-text-subtle);
  cursor: pointer;
}

.search:hover {
  border-color: var(--color-border-strong);
}

.search-keys {
  display: inline-flex;
  gap: 3px;
  margin-left: auto;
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

.footer {
  display: grid;
  gap: 10px;
  margin-top: auto;
}

.root-card {
  display: grid;
  gap: 4px;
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
