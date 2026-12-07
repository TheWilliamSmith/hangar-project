<script setup lang="ts" generic="T extends string">
import type { Component } from 'vue'

defineProps<{
  label: string
  options: { value: T, label: string, icon: Component }[]
  iconOnly?: boolean
}>()

const model = defineModel<T>({ required: true })
</script>

<template>
  <div class="segmented" :class="{ 'icon-only': iconOnly }" role="radiogroup" :aria-label="label">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      role="radio"
      class="segment"
      :class="{ active: model === option.value }"
      :aria-checked="model === option.value"
      :data-value="option.value"
      :aria-label="iconOnly ? option.label : undefined"
      :title="iconOnly ? option.label : undefined"
      @click="model = option.value"
    >
      <component :is="option.icon" :size="14" />
      <template v-if="!iconOnly">{{ option.label }}</template>
    </button>
  </div>
</template>

<style scoped>
.segmented {
  display: inline-flex;
  gap: 2px;
  padding: 3px;
  border-radius: var(--radius-md);
  background: var(--color-surface-hover);
}

.segment {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 12px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: var(--color-text-muted);
  font-weight: 500;
  cursor: pointer;
}

.icon-only {
  flex-direction: column;
}

.icon-only .segment {
  justify-content: center;
  width: 30px;
  padding: 0;
}

.segment.active {
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: var(--shadow-card);
}
</style>
