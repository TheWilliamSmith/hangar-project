<script setup lang="ts">
defineProps<{
  label: string
  value: number
  hint: string
  accent: string
}>()
</script>

<template>
  <article class="card stat">
    <span class="mono-label">{{ label }}</span>
    <strong class="stat-value">{{ value.toLocaleString('en') }}</strong>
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

.stat-value {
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
