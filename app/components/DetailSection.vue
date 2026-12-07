<script setup lang="ts">
import type { Component } from 'vue'

defineProps<{
  title: string
  icon: Component
}>()
</script>

<template>
  <section class="card detail-section">
    <header class="detail-head">
      <h2 class="detail-title">
        <component :is="icon" :size="15" />
        {{ title }}
      </h2>
      <slot name="actions" />
    </header>
    <slot />
  </section>
</template>

<style scoped>
.detail-section {
  display: grid;
  align-content: start;
  gap: 16px;
  min-width: 0;
  padding: 20px 22px 22px;
}

.detail-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 22px;
}

.detail-title {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--color-text);
  font-size: 14px;
  font-weight: 600;
}

.detail-title :deep(svg) {
  color: var(--color-text-subtle);
}

:slotted(.facts) {
  display: grid;
  grid-template-columns: 130px minmax(0, 1fr);
  gap: 12px 16px;
  margin: 0;
  font-size: 13.5px;
}

:slotted(.facts dt) {
  color: var(--color-text-muted);
}

:slotted(.facts dd) {
  min-width: 0;
  margin: 0;
  overflow-wrap: anywhere;
}

:slotted(.muted) {
  color: var(--color-text-subtle);
  font-size: 13.5px;
}
</style>
