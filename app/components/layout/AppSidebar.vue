<script setup lang="ts">
import { Activity, ChartColumnBig, Clock, FolderSearch, GitCommitHorizontal, LayoutGrid, PanelLeftClose, PanelLeftOpen, Pin, Search, Settings, Warehouse } from 'lucide-vue-next'
import { computed } from 'vue'
import { useCommandPalette } from '../../composables/layout/useCommandPalette'
import { useHealth, useHealthRefreshOnFocus } from '../../composables/project/useHealth'
import { useInsights } from '../../composables/project/useInsights'
import { useLauncher } from '../../composables/project/useLauncher'
import { useProjects } from '../../composables/project/useProjects'
import { useSettings } from '../../composables/settings/useSettings'
import { recentProjects } from '../../utils/layout/search'
import { flattenProjects } from '../../utils/project/projects'
import SidebarProjectList from './SidebarProjectList.vue'

const RECENT_LIMIT = 5

defineProps<{
  compact: boolean
}>()

const emit = defineEmits<{
  toggle: []
}>()

const { activeProjects } = useProjects()
const { health } = useHealth()
useHealthRefreshOnFocus()
const { launch } = useLauncher()
const { insights } = useInsights()
const { settings } = useSettings()
const palette = useCommandPalette()

const all = computed(() => flattenProjects(activeProjects.value))
const pinned = computed(() => all.value.filter(project => project.pinned))
const recent = computed(() => recentProjects(all.value, RECENT_LIMIT))
const rootReady = computed(() => health.value?.projectsRootReadable === true)
const rootState = computed(() => (rootReady.value ? 'Mounted read-only' : 'Not available'))
</script>

<template>
  <aside class="sidebar" :class="{ compact }" data-testid="sidebar">
    <div class="brand">
      <span class="brand-mark"><Warehouse :size="16" :stroke-width="2.25" /></span>
      <span v-if="!compact" class="brand-name">hangar</span>
      <button
        type="button"
        class="collapse"
        :aria-label="compact ? 'Expand sidebar' : 'Collapse sidebar'"
        :title="compact ? 'Expand sidebar' : 'Collapse sidebar'"
        @click="emit('toggle')"
      >
        <PanelLeftOpen v-if="compact" :size="16" />
        <PanelLeftClose v-else :size="16" />
      </button>
    </div>

    <button type="button" class="search" title="Search projects (⌘K)" @click="palette.open">
      <Search :size="15" />
      <template v-if="!compact">
        <span>Search projects</span>
        <span class="search-keys"><kbd class="kbd">⌘</kbd><kbd class="kbd">K</kbd></span>
      </template>
    </button>

    <nav class="nav">
      <NuxtLink to="/" class="nav-item" exact-active-class="active" title="Projects">
        <LayoutGrid :size="17" />
        <template v-if="!compact">
          <span>Projects</span>
          <span class="nav-count mono">{{ all.length }}</span>
        </template>
      </NuxtLink>
      <NuxtLink to="/changes" class="nav-item" active-class="active" title="Changes">
        <GitCommitHorizontal :size="17" />
        <span v-if="!compact">Changes</span>
      </NuxtLink>
      <NuxtLink to="/running" class="nav-item" active-class="active" title="Running">
        <Activity :size="17" />
        <span v-if="!compact">Running</span>
      </NuxtLink>
      <NuxtLink to="/stats" class="nav-item" active-class="active" title="Stats">
        <ChartColumnBig :size="17" />
        <span v-if="!compact">Stats</span>
      </NuxtLink>
      <NuxtLink to="/import" class="nav-item" active-class="active" title="Import">
        <FolderSearch :size="17" />
        <span v-if="!compact">Import</span>
      </NuxtLink>
      <NuxtLink to="/settings" class="nav-item" active-class="active" title="Settings">
        <Settings :size="17" />
        <span v-if="!compact">Settings</span>
      </NuxtLink>
    </nav>

    <template v-if="!compact">
      <SidebarProjectList
        title="Pinned"
        :icon="Pin"
        :projects="pinned"
        :shortcuts="settings.shortcuts.sidebar"
        :insights="insights ?? {}"
        empty="Pin a project to keep it here."
        @launch="launch"
      />
      <SidebarProjectList
        title="Recent"
        :icon="Clock"
        :projects="recent"
        :shortcuts="settings.shortcuts.sidebar"
        :insights="insights ?? {}"
        empty="Projects you open show up here."
        @launch="launch"
      />
    </template>

    <div class="root-card" :title="`Projects root: ${rootState}`">
      <div class="root-head">
        <span v-if="!compact" class="root-title">Projects root</span>
        <span class="root-dot" :class="{ ready: rootReady }" />
      </div>
      <p v-if="!compact" class="root-state mono">{{ rootState }}</p>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  position: sticky;
  top: 12px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  height: calc(100vh - 24px);
  padding: 12px 8px;
  overflow-x: hidden;
  overflow-y: auto;
  scrollbar-width: none;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 4px 4px 8px;
}

.brand-mark {
  display: grid;
  flex: none;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  background: var(--color-accent);
  color: var(--color-on-accent);
}

.brand-name {
  font-size: 17px;
  font-weight: 650;
  letter-spacing: -0.01em;
}

.collapse {
  display: grid;
  flex: none;
  place-items: center;
  width: 30px;
  height: 30px;
  margin-left: auto;
  border: 0;
  border-radius: var(--radius-sm);
  background: none;
  color: var(--color-text-subtle);
  cursor: pointer;
}

.collapse:hover {
  background: var(--color-surface-hover);
  color: var(--color-text);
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
  transition: background var(--duration-fast) ease, box-shadow var(--duration-base) ease, scale var(--duration-fast) var(--ease-out);
}

.nav-item:hover {
  background: var(--color-surface-hover);
}

.nav-item:active {
  scale: 0.98;
}

.nav-item :deep(svg) {
  transition: translate var(--duration-base) var(--ease-spring), color var(--duration-fast) ease;
}

.nav-item:hover :deep(svg) {
  translate: 2px 0;
}

.nav-item.active {
  background: var(--color-surface);
  box-shadow: var(--shadow-card);
}

.nav-item.active :deep(svg) {
  color: var(--color-accent);
}

.nav-count {
  margin-left: auto;
  color: var(--color-text-subtle);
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

.compact {
  align-items: center;
  padding: 12px 0;
}

.compact .brand {
  flex-direction: column;
  padding: 4px 0;
}

.compact .collapse {
  margin-left: 0;
}

.compact .search,
.compact .nav-item {
  justify-content: center;
  width: 40px;
  padding: 0;
}

.compact .root-card {
  padding: 12px;
}

.compact .root-head {
  justify-content: center;
}
</style>
