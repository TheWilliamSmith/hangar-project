<script setup lang="ts">
import { computed, ref } from 'vue'
import { WEEKDAYS } from '../../utils/workspace/stats'

const props = defineProps<{
  values: number[]
}>()

const HOURS = Array.from({ length: 24 }, (_, hour) => hour)
const HOUR_MARKS = [0, 6, 12, 18, 23]
const SCALE = [0.15, 0.35, 0.6, 1]

const max = computed(() => Math.max(1, ...props.values))
const hovered = ref<number | null>(null)

function valueAt(day: number, hour: number): number {
  return props.values[day * 24 + hour] ?? 0
}

function opacity(value: number): number {
  return value === 0 ? 0 : 0.12 + (value / max.value) * 0.88
}

function hourLabel(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`
}

const detail = computed(() => {
  if (hovered.value === null) {
    return null
  }
  const day = Math.floor(hovered.value / 24)
  const hour = hovered.value % 24
  return `${WEEKDAYS[day]} ${hourLabel(hour)}–${hourLabel((hour + 1) % 24)} · ${valueAt(day, hour)} commit${valueAt(day, hour) === 1 ? '' : 's'}`
})
</script>

<template>
  <div class="punchcard">
    <div class="grid" role="grid" aria-label="Commits by weekday and hour">
      <div v-for="(day, dayIndex) in WEEKDAYS" :key="day" class="row" role="row">
        <span class="day axis-text" role="rowheader">{{ day }}</span>
        <span
          v-for="hour in HOURS"
          :key="hour"
          class="cell"
          role="gridcell"
          tabindex="-1"
          :aria-label="`${day} ${hourLabel(hour)}: ${valueAt(dayIndex, hour)} commits`"
          :class="{ zero: valueAt(dayIndex, hour) === 0 }"
          :style="{ '--level': opacity(valueAt(dayIndex, hour)), '--i': dayIndex + hour / 4 }"
          data-testid="punch-cell"
          @pointerenter="hovered = dayIndex * 24 + hour"
          @pointerleave="hovered = null"
        />
      </div>
      <div class="row hours" aria-hidden="true">
        <span class="day" />
        <span v-for="hour in HOURS" :key="hour" class="hour axis-text">{{ HOUR_MARKS.includes(hour) ? hour : '' }}</span>
      </div>
    </div>
    <div class="footer">
      <span class="detail" role="status">{{ detail ?? 'Hover a cell to read it' }}</span>
      <span class="scale" aria-hidden="true">
        Less
        <span v-for="level in SCALE" :key="level" class="cell sample" :style="{ '--level': level }" />
        More
      </span>
    </div>
  </div>
</template>

<style scoped>
.punchcard {
  display: grid;
  gap: 14px;
}

.grid {
  display: grid;
  gap: 4px;
}

.row {
  display: grid;
  grid-template-columns: 34px repeat(24, minmax(0, 1fr));
  align-items: center;
  gap: 4px;
}

.axis-text {
  color: var(--color-text-subtle);
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.hour {
  text-align: center;
}

.cell {
  aspect-ratio: 1;
  min-height: 12px;
  max-height: 26px;
  border-radius: 4px;
  background: color-mix(in srgb, var(--chart-accent) calc(var(--level) * 100%), var(--chart-track));
  transition: scale var(--duration-fast) var(--ease-out), box-shadow var(--duration-fast) ease;
  animation: cell-in 0.5s var(--ease-out) backwards;
  animation-delay: calc(var(--i, 0) * 25ms);
}

.cell.zero {
  background: var(--chart-track);
}

.cell:hover {
  scale: 1.25;
  box-shadow: 0 0 0 2px var(--color-surface), 0 0 0 3px var(--color-border-strong);
}

.footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 12.5px;
}

.detail {
  color: var(--color-text-muted);
}

.scale {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--color-text-subtle);
  font-size: 11.5px;
}

.sample {
  width: 12px;
  min-height: 12px;
  animation: none;
}

@keyframes cell-in {
  from {
    opacity: 0;
    scale: 0.6;
  }
}
</style>
