<script setup lang="ts">
import { LayoutGrid, Rows3 } from 'lucide-vue-next'
import { useProjectPreferences } from '../../composables/settings/useProjectPreferences'
import type { ChoiceOption } from '../../types/ui/choices'
import type { ProjectView } from '../../utils/project/projects'
import ChoiceCards from '../ui/ChoiceCards.vue'

const { view } = useProjectPreferences()

const options: ChoiceOption<ProjectView>[] = [
  { value: 'table', label: 'Table', hint: 'Dense rows with a column per detail', icon: Rows3 },
  { value: 'cards', label: 'Cards', hint: 'Large cards grouped by folder', icon: LayoutGrid },
]
</script>

<template>
  <ChoiceCards v-model="view" name="project-view" legend="Default view" :options="options">
    <template #preview="{ value }">
      <span class="view-preview" :class="value">
        <span v-for="item in 4" :key="item" class="item">
          <span class="line" />
          <span v-if="value === 'cards'" class="line short" />
          <span v-else class="cell" />
        </span>
      </span>
    </template>
  </ChoiceCards>
</template>

<style scoped>
.view-preview {
  display: grid;
  align-content: start;
  gap: 4px;
  height: 100%;
  padding: 10px;
  background: var(--color-surface-muted);
}

.view-preview.cards {
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}

.item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  height: 13px;
  padding: 0 6px;
  border-bottom: 1px solid var(--color-border);
  background: var(--color-surface);
}

.cards .item {
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  height: 32px;
  border: 1px solid var(--color-accent-border);
  border-radius: 5px;
}

.line {
  width: 40%;
  height: 3px;
  border-radius: 2px;
  background: var(--color-text-muted);
  opacity: 0.6;
}

.cards .line {
  width: 70%;
}

.line.short {
  width: 45%;
  background: var(--color-accent);
}

.cell {
  width: 24%;
  height: 3px;
  border-radius: 2px;
  background: var(--color-accent);
  opacity: 0.7;
}
</style>
