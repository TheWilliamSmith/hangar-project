<script setup lang="ts" generic="T extends string">
import type { ChoiceOption } from '../../types/ui/choices'

defineProps<{
  name: string
  legend: string
  options: ChoiceOption<T>[]
}>()

const model = defineModel<T>({ required: true })
</script>

<template>
  <fieldset class="choices">
    <legend class="sr-only">{{ legend }}</legend>
    <label
      v-for="option in options"
      :key="option.value"
      class="choice"
      :class="{ selected: model === option.value }"
      :data-value="option.value"
    >
      <input v-model="model" type="radio" :name="name" class="sr-only" :value="option.value">
      <span v-if="$slots.preview" class="preview" aria-hidden="true">
        <slot name="preview" :value="option.value" />
      </span>
      <span class="caption">
        <component :is="option.icon" :size="15" />
        <span class="label">{{ option.label }}</span>
      </span>
      <span class="hint">{{ option.hint }}</span>
    </label>
  </fieldset>
</template>

<style scoped>
.choices {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 220px));
  gap: 14px;
  margin: 0;
  padding: 0;
  border: 0;
}

.choice {
  display: grid;
  align-content: start;
  gap: 6px;
  padding: 8px 8px 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  cursor: pointer;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.choice:hover {
  border-color: var(--color-border-strong);
}

.choice.selected {
  border-color: var(--color-accent);
  box-shadow: 0 0 0 3px var(--color-accent-soft);
}

.choice:has(:focus-visible) {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.preview {
  display: block;
  height: 96px;
  overflow: hidden;
  border-radius: var(--radius-sm);
}

.caption {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 4px 4px 0;
  font-weight: 550;
}

.hint {
  padding: 0 4px;
  color: var(--color-text-muted);
  font-size: 12.5px;
}
</style>
