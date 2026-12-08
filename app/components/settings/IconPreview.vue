<script setup lang="ts">
import type { Component } from 'vue'

withDefaults(defineProps<{
  icon: Component
  muted?: boolean
}>(), {
  muted: false,
})
</script>

<template>
  <span class="icon-preview" :class="{ muted }">
    <span class="tile"><component :is="icon" :size="26" /></span>
  </span>
</template>

<style scoped>
.icon-preview {
  display: grid;
  height: 100%;
  place-items: center;
  background:
    radial-gradient(circle, var(--color-border-strong) 1px, transparent 1.5px) 0 0 / 12px 12px,
    var(--color-surface-muted);
}

.tile {
  display: grid;
  width: 54px;
  height: 54px;
  place-items: center;
  border: 1px solid var(--color-accent-border);
  border-radius: 14px;
  background: var(--color-surface);
  box-shadow: 0 6px 18px color-mix(in oklab, var(--color-accent) 22%, transparent);
  color: var(--color-accent);
}

.muted .tile {
  border-style: dashed;
  border-color: var(--color-border-strong);
  box-shadow: none;
  color: var(--color-text-subtle);
}
</style>
