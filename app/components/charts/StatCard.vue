<script setup lang="ts">
import { ArrowDown, ArrowUp } from 'lucide-vue-next'
import { computed } from 'vue'
import { useCountUp } from '../../composables/ui/useCountUp'
import SparkArea from './SparkArea.vue'

const props = withDefaults(defineProps<{
  label: string
  value: number
  accent: string
  hint?: string
  delta?: number | null
  deltaLabel?: string
  upIsGood?: boolean
  trend?: number[]
  meter?: number | null
}>(), {
  hint: '',
  delta: null,
  deltaLabel: '',
  upIsGood: true,
  trend: () => [],
  meter: null,
})

const display = useCountUp(() => props.value)
const good = computed(() => props.delta !== null && (props.delta >= 0) === props.upIsGood)
</script>

<template>
  <article class="card stat">
    <span class="mono-label">{{ label }}</span>
    <div class="stat-main">
      <strong class="stat-value">{{ display.toLocaleString('en') }}</strong>
      <div v-if="trend.length > 1" class="stat-spark">
        <SparkArea :values="trend" :color="accent" />
      </div>
    </div>
    <span v-if="delta !== null" class="stat-delta-row">
      <span class="stat-delta" :class="good ? 'good' : 'bad'" data-testid="delta">
        <ArrowUp v-if="delta >= 0" :size="12" :stroke-width="2.5" />
        <ArrowDown v-else :size="12" :stroke-width="2.5" />
        {{ Math.abs(delta).toLocaleString('en') }}%
      </span>
      <span class="stat-hint">{{ deltaLabel }}</span>
    </span>
    <span v-else-if="hint" class="stat-hint">
      <span class="stat-dot" :style="{ background: accent }" />
      {{ hint }}
    </span>
    <span v-if="meter !== null" class="stat-meter" role="meter" :aria-valuenow="meter" aria-valuemin="0" aria-valuemax="100" :aria-label="`${label}: ${meter}%`">
      <span class="stat-meter-fill" :style="{ width: `${meter}%`, background: accent }" />
    </span>
  </article>
</template>

<style scoped>
.stat {
  display: grid;
  align-content: start;
  gap: 10px;
  min-width: 0;
  padding: 18px 20px;
  transition: translate var(--duration-base) var(--ease-out), box-shadow var(--duration-base) ease;
}

.stat:hover {
  translate: 0 -2px;
  box-shadow: 0 8px 24px light-dark(rgb(16 16 20 / 7%), rgb(0 0 0 / 40%));
}

.stat-main {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  min-width: 0;
}

.stat-value {
  font-size: 32px;
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1;
}

.stat-spark {
  flex: 0 1 112px;
  min-width: 60px;
  height: 38px;
}

.stat-delta-row {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.stat-delta {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 22px;
  padding: 0 7px;
  border-radius: 6px;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 500;
}

.stat-delta.good {
  background: var(--color-success-soft);
  color: var(--color-success);
}

.stat-delta.bad {
  background: var(--color-danger-soft);
  color: var(--color-danger);
}

.stat-hint {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--color-text-muted);
  font-size: 13px;
}

.stat-dot {
  width: 8px;
  height: 8px;
  border-radius: 2px;
}

.stat-meter {
  display: block;
  height: 6px;
  overflow: hidden;
  border-radius: 999px;
  background: var(--chart-track);
}

.stat-meter-fill {
  display: block;
  height: 100%;
  border-radius: 999px;
  transition: width var(--duration-slow) var(--ease-out);
  animation: grow 0.9s var(--ease-out) backwards;
  transform-origin: left;
}

@keyframes grow {
  from {
    scale: 0 1;
  }
}
</style>
