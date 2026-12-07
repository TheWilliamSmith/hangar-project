<script setup lang="ts">
const props = defineProps<{
  label: string
  value: number
  hint: string
  accent: string
}>()

const display = useCountUp(() => props.value)
</script>

<template>
  <article class="card stat">
    <span class="mono-label">{{ label }}</span>
    <strong class="stat-value">{{ display.toLocaleString('en') }}</strong>
    <span class="stat-hint">
      <span class="stat-dot" :style="{ background: accent }" />
      {{ hint }}
    </span>
  </article>
</template>

<style scoped>
.stat {
  display: grid;
  gap: 10px;
  padding: 18px 20px;
}

.stat {
  transition: translate var(--duration-base) var(--ease-out), box-shadow var(--duration-base) ease;
}

.stat:hover {
  translate: 0 -2px;
  box-shadow: 0 8px 24px light-dark(rgb(16 16 20 / 7%), rgb(0 0 0 / 40%));
}

.stat-value {
  font-variant-numeric: tabular-nums;
  font-size: 32px;
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1;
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
</style>
