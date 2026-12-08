<script setup lang="ts">
import { CalendarDays, CalendarRange } from 'lucide-vue-next'
import type { StatsRange } from '../../../shared/types/stats'
import { useWorkspacePreferences } from '../../composables/settings/useWorkspacePreferences'
import type { ChoiceOption } from '../../types/ui/choices'
import { RANGE_LABELS } from '../../utils/workspace/stats'
import ChoiceCards from '../ui/ChoiceCards.vue'

const BARS: Record<StatsRange, number[]> = {
  '7d': [4, 7, 3, 9, 6, 2, 8],
  '30d': [3, 5, 8, 4, 6, 9, 5, 7, 3, 6, 8, 4],
  '90d': [5, 3, 6, 8, 4, 7, 9, 5, 6, 3, 7, 8, 4, 6, 5, 9],
  '12m': [4, 6, 5, 8, 7, 9, 6, 5, 8, 7, 9, 8, 6, 7, 5, 8, 9, 7, 6, 8],
}

const { statsRange } = useWorkspacePreferences()

const options: ChoiceOption<StatsRange>[] = (Object.keys(BARS) as StatsRange[]).map(value => ({
  value,
  label: RANGE_LABELS[value].short,
  hint: value === '12m' ? 'Bucketed by week' : 'Bucketed by day',
  icon: value === '12m' ? CalendarRange : CalendarDays,
}))
</script>

<template>
  <ChoiceCards v-model="statsRange" name="stats-range" legend="Default period" :options="options">
    <template #preview="{ value }">
      <span class="bars-preview">
        <span v-for="(height, index) in BARS[value]" :key="index" class="bar" :style="{ height: `${height * 9}%` }" />
      </span>
    </template>
  </ChoiceCards>
</template>

<style scoped>
.bars-preview {
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: 100%;
  padding: 12px 12px 10px;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-surface-muted);
}

.bar {
  flex: 1;
  border-radius: 2px 2px 0 0;
  background: var(--color-accent);
  opacity: 0.8;
}
</style>
