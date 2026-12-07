<script setup lang="ts">
import { computed } from 'vue'

export interface RankedRow {
  key: string
  label: string
  value: number
  display: string
  title?: string
}

const props = withDefaults(defineProps<{
  rows: RankedRow[]
  color?: string
  max?: number | null
}>(), {
  color: 'var(--chart-accent)',
  max: null,
})

const scale = computed(() => props.max ?? Math.max(1, ...props.rows.map(row => row.value)))
</script>

<template>
  <ul class="ranked">
    <li
      v-for="(row, index) in rows"
      :key="row.key"
      class="ranked-row rise"
      :style="{ '--i': index }"
      :title="row.title ?? `${row.label}: ${row.display}`"
      data-testid="ranked-row"
    >
      <span class="ranked-label">
        <slot name="label" :row="row" :index="index">{{ row.label }}</slot>
      </span>
      <span class="ranked-track">
        <span class="ranked-fill" :style="{ width: `${Math.max(2, (row.value / scale) * 100)}%`, background: color }" />
      </span>
      <span class="ranked-value">{{ row.display }}</span>
    </li>
  </ul>
</template>

<style scoped>
.ranked {
  display: grid;
  gap: 14px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.ranked-row {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(60px, 1fr) 44px;
  align-items: center;
  gap: 14px;
  font-size: 13.5px;
}

.ranked-label {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.ranked-track {
  height: 6px;
  overflow: hidden;
  border-radius: 999px;
  background: var(--chart-track);
}

.ranked-fill {
  display: block;
  height: 100%;
  border-radius: 999px;
  transform-origin: left;
  transition: width var(--duration-slow) var(--ease-out);
  animation: grow 0.9s var(--ease-out) backwards;
  animation-delay: calc(var(--i, 0) * 60ms + 150ms);
}

.ranked-value {
  color: var(--color-text-muted);
  font-family: var(--font-mono);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  text-align: right;
}

@keyframes grow {
  from {
    scale: 0 1;
  }
}
</style>
