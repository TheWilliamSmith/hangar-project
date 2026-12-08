<script setup lang="ts">
import PageHeader from '../components/layout/PageHeader.vue'
import { SETTINGS_TABS } from '../utils/settings/tabs'
</script>

<template>
  <div class="page">
    <PageHeader title="Settings" />

    <div class="settings">
      <nav class="tabs" aria-label="Settings">
        <NuxtLink v-for="tab in SETTINGS_TABS" :key="tab.to" :to="tab.to" class="tab" active-class="active">
          <component :is="tab.icon" :size="16" />
          {{ tab.label }}
        </NuxtLink>
      </nav>
      <div class="tab-content">
        <NuxtPage />
      </div>
    </div>
  </div>
</template>

<style scoped>
.settings {
  display: grid;
  grid-template-columns: 200px minmax(0, 1fr);
  gap: 28px;
  padding: 28px;
}

.tabs {
  position: sticky;
  top: 24px;
  display: grid;
  align-content: start;
  gap: 2px;
  align-self: start;
}

.tab {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 36px;
  padding: 0 12px;
  border-radius: var(--radius-sm);
  color: var(--color-text-muted);
  font-weight: 500;
  text-decoration: none;
}

.tab:hover {
  background: var(--color-surface-hover);
  color: var(--color-text);
}

.tab.active {
  background: var(--color-surface-hover);
  color: var(--color-text);
}

.tab-content {
  display: grid;
  align-content: start;
  gap: 20px;
  min-width: 0;
}
</style>
