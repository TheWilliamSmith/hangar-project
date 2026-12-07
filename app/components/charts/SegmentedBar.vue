<script setup lang="ts">
import { computed } from 'vue'

export interface Segment {
  key: string
  label: string
  value: number
  color: string
  ink: string
  hint?: string
}

const props = defineProps<{
  segments: Segment[]
  unit: string
}>()

const MIN_LABEL_SHARE = 9

const total = computed(() => props.segments.reduce((sum, segment) => sum + segment.value, 0))
const parts = computed(() => props.segments
  .filter(segment => segment.value > 0)
  .map(segment => ({ ...segment, share: total.value ? Math.round((segment.value / total.value) * 100) : 0 })))
</script>

<template>
  <div class="segmented-bar">
    <div class="bar" role="img" :aria-label="parts.map(part => `${part.label}: ${part.value} ${unit} (${part.share}%)`).join(', ')">
      <span
        v-for="(part, index) in parts"
        :key="part.key"
        class="part"
        :style="{ flexGrow: part.value, background: part.color, color: part.ink, '--i': index }"
        :title="`${part.label}: ${part.value} ${unit} · ${part.share}%`"
        data-testid="segment"
      >
        <span v-if="part.share >= MIN_LABEL_SHARE" class="part-label">{{ part.share }}%</span>
      </span>
    </div>
    <ul class="legend">
      <li v-for="segment in segments" :key="segment.key" class="legend-row">
        <span class="swatch" :style="{ background: segment.color }" />
        <span class="legend-name">
          {{ segment.label }}
          <span v-if="segment.hint" class="legend-hint">{{ segment.hint }}</span>
        </span>
        <span class="legend-value">{{ segment.value }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.segmented-bar {
  display: grid;
  gap: 18px;
}

.bar {
  display: flex;
  gap: 2px;
  height: 28px;
}

.part {
  display: flex;
  align-items: center;
  min-width: 4px;
  padding: 0 8px;
  overflow: hidden;
  border-radius: 4px;
  transform-origin: left;
  animation: grow 0.8s var(--ease-out) backwards;
  animation-delay: calc(var(--i, 0) * 90ms);
}

.part-label {
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.legend {
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.legend-row {
  display: grid;
  grid-template-columns: 10px minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
  font-size: 13.5px;
}

.swatch {
  width: 10px;
  height: 10px;
  border-radius: 3px;
}

.legend-name {
  display: grid;
}

.legend-hint {
  color: var(--color-text-subtle);
  font-size: 12px;
}

.legend-value {
  font-family: var(--font-mono);
  font-size: 12.5px;
  font-variant-numeric: tabular-nums;
}

@keyframes grow {
  from {
    opacity: 0;
    scale: 0 1;
  }
}
</style>
