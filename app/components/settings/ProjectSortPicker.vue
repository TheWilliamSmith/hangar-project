<script setup lang="ts">
import { ArrowDownAZ, Clock, Sparkle } from 'lucide-vue-next'
import { useProjectPreferences } from '../../composables/settings/useProjectPreferences'
import type { ChoiceOption } from '../../types/ui/choices'
import type { ProjectSort } from '../../utils/settings/projects'
import ChoiceCards from '../ui/ChoiceCards.vue'

const SAMPLES: Record<ProjectSort, string[]> = {
  name: ['api', 'billing', 'console'],
  opened: ['2m', '1h', '3d'],
  created: ['new', 'Nov', 'Oct'],
}

const { sort } = useProjectPreferences()

const options: ChoiceOption<ProjectSort>[] = [
  { value: 'name', label: 'Name', hint: 'Alphabetical, pinned projects first', icon: ArrowDownAZ },
  { value: 'opened', label: 'Last opened', hint: 'What you worked on lately comes first', icon: Clock },
  { value: 'created', label: 'Recently added', hint: 'The newest projects in Hangar first', icon: Sparkle },
]
</script>

<template>
  <ChoiceCards v-model="sort" name="project-sort" legend="Sort order" :options="options">
    <template #preview="{ value }">
      <span class="sort-preview">
        <span v-for="(sample, index) in SAMPLES[value]" :key="sample" class="row" :style="{ '--rank': index }">
          <span class="key mono">{{ sample }}</span>
          <span class="line" />
        </span>
      </span>
    </template>
  </ChoiceCards>
</template>

<style scoped>
.sort-preview {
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
  gap: 8px;
  height: 20px;
  padding: 0 8px;
  border: 1px solid var(--color-border);
  border-radius: 4px;
  background: var(--color-surface);
  opacity: calc(1 - var(--rank) * 0.22);
}

.key {
  min-width: 42px;
  color: var(--color-accent);
  font-size: 10px;
}

.line {
  width: 40%;
  height: 4px;
  border-radius: 2px;
  background: var(--color-border-strong);
}
</style>
