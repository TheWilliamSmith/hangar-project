<script setup lang="ts">
import { computed } from 'vue'
import type { StackId } from '../../shared/types/stack'
import { STACK_META } from '../utils/stacks'
import { ART_COLUMNS, ART_DITHER, ART_LINES, ART_LOGO_TRANSFORM, ART_ROWS, ART_STEPS } from '../utils/tech-art'

const props = defineProps<{
  stack: StackId | null
}>()

const meta = computed(() => (props.stack ? STACK_META[props.stack] : null))
</script>

<template>
  <svg
    class="tech-art"
    :viewBox="`0 0 ${ART_COLUMNS} ${ART_ROWS}`"
    aria-hidden="true"
    :style="{ color: meta?.color ?? 'var(--color-border-strong)' }"
    :data-stack="stack ?? 'none'"
  >
    <g class="pattern">
      <path :d="ART_DITHER" fill="currentColor" />
      <path :d="ART_STEPS" fill="none" stroke="currentColor" stroke-width="0.1" opacity="0.45" />
      <path :d="ART_LINES" class="cut" opacity="0.5" />
    </g>
    <path v-if="meta" :d="meta.icon" :transform="ART_LOGO_TRANSFORM" class="cut" data-testid="tech-logo" />
  </svg>
</template>

<style scoped>
.tech-art {
  display: block;
  height: 100%;
  aspect-ratio: 84 / 34;
}

.pattern {
  shape-rendering: crispEdges;
}

.cut {
  fill: var(--color-surface);
}
</style>
