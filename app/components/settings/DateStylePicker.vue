<script setup lang="ts">
import { CalendarDays, History } from 'lucide-vue-next'
import { computed } from 'vue'
import { useAppearancePreferences } from '../../composables/settings/useAppearancePreferences'
import type { ChoiceOption } from '../../types/ui/choices'
import type { DateStyle } from '../../utils/settings/appearance'
import { formatWhen } from '../../utils/ui/format'
import ChoiceCards from '../ui/ChoiceCards.vue'

const HOUR_MS = 60 * 60 * 1000
const AGES = [2 * HOUR_MS, 26 * HOUR_MS, 9 * 24 * HOUR_MS]

const { dates } = useAppearancePreferences()
const now = new Date()
const samples = computed(() => AGES.map(age => new Date(now.getTime() - age).toISOString()))

const options: ChoiceOption<DateStyle>[] = [
  { value: 'relative', label: 'Relative', hint: 'How long ago, like 2 hr. ago', icon: History },
  { value: 'absolute', label: 'Absolute', hint: 'The date and time it happened', icon: CalendarDays },
]
</script>

<template>
  <ChoiceCards v-model="dates" name="dates" legend="Dates" :options="options">
    <template #preview="{ value }">
      <span class="dates-preview">
        <span v-for="sample in samples" :key="sample" class="row">
          <span class="line" />
          <span class="when mono">{{ formatWhen(sample, now, value) }}</span>
        </span>
      </span>
    </template>
  </ChoiceCards>
</template>

<style scoped>
.dates-preview {
  display: grid;
  align-content: center;
  gap: 5px;
  height: 100%;
  padding: 10px;
  background: var(--color-surface-muted);
}

.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  height: 20px;
  padding: 0 8px;
  border: 1px solid var(--color-border);
  border-radius: 4px;
  background: var(--color-surface);
}

.line {
  width: 34%;
  height: 4px;
  border-radius: 2px;
  background: var(--color-border-strong);
}

.when {
  color: var(--color-accent);
  font-size: 10px;
  white-space: nowrap;
}
</style>
