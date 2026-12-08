<script setup lang="ts">
import { computed, useId } from 'vue'
import { areaPath, smoothPath, toPoints } from '../../utils/charts/geometry'

const props = defineProps<{
  values: number[]
  color: string
}>()

const WIDTH = 120
const HEIGHT = 40
const PADDING = 3

const gradient = `spark-${useId()}`
const max = computed(() => Math.max(1, ...props.values))
const points = computed(() => toPoints(props.values, WIDTH, HEIGHT - PADDING, max.value).map(point => ({ ...point, y: point.y + PADDING })))
const line = computed(() => smoothPath(points.value))
const area = computed(() => areaPath(points.value, HEIGHT))
</script>

<template>
  <svg class="spark" :viewBox="`0 0 ${WIDTH} ${HEIGHT}`" preserveAspectRatio="none" aria-hidden="true" :style="{ color }">
    <defs>
      <linearGradient :id="gradient" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0%" stop-color="currentColor" stop-opacity="0.18" />
        <stop offset="100%" stop-color="currentColor" stop-opacity="0" />
      </linearGradient>
    </defs>
    <path :d="area" :fill="`url(#${gradient})`" class="spark-area" />
    <path :d="line" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" pathLength="1" class="spark-line" />
  </svg>
</template>

<style scoped>
.spark {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.spark-line {
  stroke-dasharray: 1;
  stroke-dashoffset: 0;
  animation: draw 1.1s var(--ease-out) backwards;
}

.spark-area {
  animation: fade-up var(--duration-slow) var(--ease-out) 0.3s backwards;
}

@keyframes draw {
  from {
    stroke-dashoffset: 1;
  }
}

@keyframes fade-up {
  from {
    opacity: 0;
  }
}
</style>
