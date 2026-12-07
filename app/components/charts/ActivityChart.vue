<script setup lang="ts">
import { Table2 } from 'lucide-vue-next'
import { computed, onBeforeUnmount, onMounted, ref, useId } from 'vue'
import { areaPath, labelIndexes, nearestIndex, niceMax, smoothPath, tickValues, toPoints } from '../../utils/chart'

export interface ChartSeries {
  key: string
  label: string
  color: string
  values: number[]
  area?: boolean
  dashed?: boolean
}

const props = defineProps<{
  labels: string[]
  series: ChartSeries[]
  unit: string
}>()

const PLOT_HEIGHT = 220
const LEFT = 40
const RIGHT = 8
const TOP = 8
const BOTTOM = 30

const id = useId()
const root = ref<HTMLElement | null>(null)
const width = ref(640)
const active = ref<number | null>(null)
const showTable = ref(false)
let observer: ResizeObserver | null = null

const plotWidth = computed(() => Math.max(120, width.value - LEFT - RIGHT))
const max = computed(() => niceMax(Math.max(0, ...props.series.flatMap(item => item.values))))
const ticks = computed(() => tickValues(max.value))
const xLabels = computed(() => labelIndexes(props.labels.length).map(index => ({
  index,
  x: props.labels.length > 1 ? (index / (props.labels.length - 1)) * plotWidth.value : 0,
  text: props.labels[index] ?? '',
})))

const drawn = computed(() => props.series.map((item) => {
  const points = toPoints(item.values, plotWidth.value, PLOT_HEIGHT, max.value)
  return { ...item, points, line: smoothPath(points), area: item.area ? areaPath(points, PLOT_HEIGHT) : null }
}))

const crosshairX = computed(() => (active.value === null ? null : (drawn.value[0]?.points[active.value]?.x ?? null)))

const tooltip = computed(() => {
  if (active.value === null) {
    return null
  }
  const index = active.value
  const left = LEFT + (crosshairX.value ?? 0)
  return {
    label: props.labels[index] ?? '',
    rows: props.series.map(item => ({ key: item.key, label: item.label, color: item.color, dashed: item.dashed, value: item.values[index] ?? 0 })),
    style: { left: `${left}px`, transform: left > width.value * 0.65 ? 'translateX(calc(-100% - 14px))' : 'translateX(14px)' },
  }
})

function yOf(value: number): number {
  return PLOT_HEIGHT - (max.value > 0 ? (value / max.value) * PLOT_HEIGHT : 0)
}

function onPointer(event: PointerEvent): void {
  const bounds = (event.currentTarget as SVGRectElement).getBoundingClientRect()
  active.value = nearestIndex(event.clientX - bounds.left, bounds.width, props.labels.length)
}

function onKeydown(event: KeyboardEvent): void {
  const last = props.labels.length - 1
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault()
    const step = event.key === 'ArrowRight' ? 1 : -1
    active.value = Math.min(last, Math.max(0, (active.value ?? (step > 0 ? -1 : last + 1)) + step))
  }
  if (event.key === 'Escape') {
    active.value = null
  }
}

onMounted(() => {
  if (!root.value) {
    return
  }
  width.value = root.value.clientWidth || width.value
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(([entry]) => {
      width.value = entry?.contentRect.width || width.value
    })
    observer.observe(root.value)
  }
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div class="activity-chart">
    <div class="chart-bar">
      <ul class="legend">
        <li v-for="item in series" :key="item.key" class="legend-item">
          <svg width="16" height="8" aria-hidden="true">
            <line x1="1" x2="15" y1="4" y2="4" :stroke="item.color" stroke-width="2" stroke-linecap="round" :stroke-dasharray="item.dashed ? '3 3' : undefined" />
          </svg>
          {{ item.label }}
        </li>
      </ul>
      <button type="button" class="table-toggle" :class="{ on: showTable }" :aria-pressed="showTable" data-testid="table-toggle" @click="showTable = !showTable">
        <Table2 :size="14" />
        Table
      </button>
    </div>

    <div v-if="showTable" class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th scope="col">Period</th>
            <th v-for="item in series" :key="item.key" scope="col">{{ item.label }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(label, index) in labels" :key="label">
            <th scope="row">{{ label }}</th>
            <td v-for="item in series" :key="item.key">{{ item.values[index] ?? 0 }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div
      v-else
      ref="root"
      class="plot"
      tabindex="0"
      role="img"
      :aria-label="`${unit} over time, ${series.map(item => item.label).join(', ')}. Use arrow keys to read values.`"
      @keydown="onKeydown"
      @blur="active = null"
    >
      <svg :width="width" :height="PLOT_HEIGHT + TOP + BOTTOM" class="svg">
        <defs>
          <linearGradient v-for="item in drawn.filter(entry => entry.area)" :id="`${id}-${item.key}`" :key="item.key" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" :stop-color="item.color" stop-opacity="0.16" />
            <stop offset="100%" :stop-color="item.color" stop-opacity="0" />
          </linearGradient>
        </defs>
        <g :transform="`translate(${LEFT}, ${TOP})`">
          <g v-for="tick in ticks" :key="tick">
            <line x1="0" :x2="plotWidth" :y1="yOf(tick)" :y2="yOf(tick)" class="grid" />
            <text :x="-10" :y="yOf(tick)" dy="0.32em" text-anchor="end" class="axis-label">{{ tick.toLocaleString('en') }}</text>
          </g>
          <text
            v-for="label in xLabels"
            :key="label.index"
            :x="label.x"
            :y="PLOT_HEIGHT + 20"
            :text-anchor="label.index === 0 ? 'start' : label.index === labels.length - 1 ? 'end' : 'middle'"
            class="axis-label"
          >{{ label.text }}</text>
          <template v-for="item in drawn" :key="item.key">
            <path v-if="item.area" :d="item.area" :fill="`url(#${id}-${item.key})`" class="area" />
            <path
              :d="item.line"
              fill="none"
              :stroke="item.color"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="line"
              :class="{ dashed: item.dashed }"
              :pathLength="item.dashed ? undefined : 1"
              data-testid="series-line"
            />
          </template>
          <template v-if="crosshairX !== null && active !== null">
            <line :x1="crosshairX" :x2="crosshairX" y1="0" :y2="PLOT_HEIGHT" class="crosshair" />
            <circle
              v-for="item in drawn"
              :key="item.key"
              :cx="crosshairX"
              :cy="item.points[active]?.y ?? PLOT_HEIGHT"
              r="4"
              :fill="item.color"
              class="dot"
            />
          </template>
          <rect
            x="0"
            y="0"
            :width="plotWidth"
            :height="PLOT_HEIGHT"
            fill="transparent"
            class="hit"
            @pointermove="onPointer"
            @pointerleave="active = null"
          />
        </g>
      </svg>
      <div v-if="tooltip" class="tooltip" :style="tooltip.style" role="status" data-testid="chart-tooltip">
        <span class="tooltip-title">{{ tooltip.label }}</span>
        <span v-for="row in tooltip.rows" :key="row.key" class="tooltip-row">
          <svg width="12" height="6" aria-hidden="true">
            <line x1="1" x2="11" y1="3" y2="3" :stroke="row.color" stroke-width="2" stroke-linecap="round" :stroke-dasharray="row.dashed ? '2 2' : undefined" />
          </svg>
          <strong>{{ row.value.toLocaleString('en') }}</strong>
          <span class="tooltip-name">{{ row.label }}</span>
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.activity-chart {
  display: grid;
  gap: 14px;
  min-width: 0;
}

.chart-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.legend {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 16px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  max-width: 200px;
  overflow: hidden;
  color: var(--color-text-muted);
  font-size: 12.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.table-toggle {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 10px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text-muted);
  font-size: 12px;
  cursor: pointer;
}

.table-toggle.on,
.table-toggle:hover {
  background: var(--color-surface-hover);
  color: var(--color-text);
}

.plot {
  position: relative;
  min-width: 0;
  border-radius: var(--radius-sm);
  outline: none;
}

.plot:focus-visible {
  box-shadow: 0 0 0 3px var(--color-accent-soft);
}

.svg {
  display: block;
  overflow: visible;
}

.grid {
  stroke: var(--chart-grid);
  stroke-width: 1;
}

.line {
  stroke-dasharray: 1;
  animation: draw 1.2s var(--ease-out) backwards;
}

.line.dashed {
  stroke-dasharray: 4 5;
  animation: fade 0.6s ease 0.4s backwards;
}

.area {
  animation: fade 0.6s ease 0.5s backwards;
}

.crosshair {
  stroke: var(--color-border-strong);
  stroke-width: 1;
}

.dot {
  stroke: var(--color-surface);
  stroke-width: 2;
}

.hit {
  cursor: crosshair;
}

.tooltip {
  position: absolute;
  top: 8px;
  z-index: 2;
  display: grid;
  gap: 4px;
  min-width: 150px;
  padding: 10px 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  box-shadow: var(--shadow-dialog);
  font-size: 12.5px;
  pointer-events: none;
}

.tooltip-title {
  margin-bottom: 2px;
  color: var(--color-text-subtle);
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.tooltip-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.tooltip-row strong {
  min-width: 24px;
  font-variant-numeric: tabular-nums;
}

.tooltip-name {
  overflow: hidden;
  color: var(--color-text-muted);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.table-wrap {
  max-height: 280px;
  overflow: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12.5px;
}

.data-table th,
.data-table td {
  padding: 6px 8px;
  border-bottom: 1px solid var(--color-border);
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.data-table th:first-child {
  text-align: left;
}

.data-table thead th {
  position: sticky;
  top: 0;
  background: var(--color-surface);
  color: var(--color-text-muted);
  font-weight: 500;
}

@keyframes draw {
  from {
    stroke-dashoffset: 1;
  }
}

@keyframes fade {
  from {
    opacity: 0;
  }
}
</style>
