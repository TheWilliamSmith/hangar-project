<script setup lang="ts">
import { Rows2, Rows4 } from 'lucide-vue-next'
import { useAppearancePreferences } from '../../composables/settings/useAppearancePreferences'
import type { ChoiceOption } from '../../types/ui/choices'
import type { Density } from '../../utils/settings/appearance'
import ChoiceCards from '../ui/ChoiceCards.vue'

const ROWS: Record<Density, number> = {
  comfortable: 4,
  compact: 6,
}

const { density } = useAppearancePreferences()

const options: ChoiceOption<Density>[] = [
  { value: 'comfortable', label: 'Comfortable', hint: 'Roomy rows and cards', icon: Rows2 },
  { value: 'compact', label: 'Compact', hint: 'More projects on screen', icon: Rows4 },
]
</script>

<template>
  <ChoiceCards v-model="density" name="density" legend="Density" :options="options">
    <template #preview="{ value }">
      <span class="density-preview" :class="value">
        <span v-for="row in ROWS[value]" :key="row" class="row">
          <span class="dot" />
          <span class="line" />
        </span>
      </span>
    </template>
  </ChoiceCards>
</template>

<style scoped>
.density-preview {
  display: grid;
  align-content: start;
  gap: 6px;
  height: 100%;
  padding: 10px;
  background: var(--color-surface-muted);
}

.density-preview.compact {
  gap: 3px;
}

.row {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 14px;
  padding: 0 6px;
  border: 1px solid var(--color-border);
  border-radius: 4px;
  background: var(--color-surface);
}

.compact .row {
  height: 10px;
}

.dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--color-accent);
}

.line {
  width: 55%;
  height: 3px;
  border-radius: 2px;
  background: var(--color-border-strong);
}
</style>
