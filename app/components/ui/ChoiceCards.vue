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
        <slot name="preview" :value="option.value" :option="option" />
      </span>
      <span class="caption">
        <component :is="option.icon" :size="15" />
        <span class="label">{{ option.label }}</span>
      </span>
      <span class="hint">{{ option.hint }}</span>
    </label>
  </fieldset>
</template>

<style scoped src="./choice-cards.css"></style>
