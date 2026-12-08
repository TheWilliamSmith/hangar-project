<script setup lang="ts" generic="T extends string">
import type { ChoiceOption } from '../../types/ui/choices'

defineProps<{
  name: string
  legend: string
  options: ChoiceOption<T>[]
}>()

const model = defineModel<T[]>({ required: true })

function toggle(value: T, checked: boolean): void {
  model.value = checked ? [...model.value, value] : model.value.filter(item => item !== value)
}
</script>

<template>
  <fieldset class="choices">
    <legend class="sr-only">{{ legend }}</legend>
    <label
      v-for="option in options"
      :key="option.value"
      class="choice"
      :class="{ selected: model.includes(option.value) }"
      :data-value="option.value"
    >
      <input
        type="checkbox"
        :name="name"
        class="sr-only"
        :value="option.value"
        :checked="model.includes(option.value)"
        @change="toggle(option.value, ($event.target as HTMLInputElement).checked)"
      >
      <span v-if="$slots.preview" class="preview" aria-hidden="true">
        <slot name="preview" :value="option.value" :option="option" :checked="model.includes(option.value)" />
      </span>
      <span class="caption">
        <component :is="option.icon" :size="15" />
        <span class="label">{{ option.label }}</span>
        <span class="check" :class="{ on: model.includes(option.value) }" />
      </span>
      <span class="hint">{{ option.hint }}</span>
    </label>
  </fieldset>
</template>

<style scoped src="./choice-cards.css"></style>
