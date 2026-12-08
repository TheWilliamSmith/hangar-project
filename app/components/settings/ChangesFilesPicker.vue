<script setup lang="ts">
import { List, ListCollapse, ListMinus } from 'lucide-vue-next'
import { useWorkspacePreferences } from '../../composables/settings/useWorkspacePreferences'
import type { ChoiceOption } from '../../types/ui/choices'
import type { ChangesFileLimit } from '../../utils/settings/workspace'
import ChoiceCards from '../ui/ChoiceCards.vue'

const PREVIEW_ROWS: Record<ChangesFileLimit, number> = {
  four: 3,
  eight: 5,
  all: 8,
}

const STATUS_LETTERS = ['M', 'U', 'M', 'A', 'D', 'M', 'U', 'M']

const { changesFiles } = useWorkspacePreferences()

const options: ChoiceOption<ChangesFileLimit>[] = [
  { value: 'four', label: '4 files', hint: 'A quick glance, the rest one click away', icon: ListMinus },
  { value: 'eight', label: '8 files', hint: 'Enough to recognize the work in progress', icon: ListCollapse },
  { value: 'all', label: 'All files', hint: 'Every changed file, up to 200 per project', icon: List },
]
</script>

<template>
  <ChoiceCards v-model="changesFiles" name="changes-files" legend="Files per project" :options="options">
    <template #preview="{ value }">
      <span class="files-preview">
        <span class="card">
          <span v-for="row in PREVIEW_ROWS[value]" :key="row" class="row">
            <span class="letter mono">{{ STATUS_LETTERS[row - 1] }}</span>
            <span class="line" />
          </span>
          <span v-if="value !== 'all'" class="more" />
        </span>
      </span>
    </template>
  </ChoiceCards>
</template>

<style scoped>
.files-preview {
  display: grid;
  height: 100%;
  padding: 8px 10px;
  background: var(--color-surface-muted);
}

.card {
  display: grid;
  align-content: start;
  gap: 2px;
  padding: 6px 8px;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  background: var(--color-surface);
}

.row {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 7px;
}

.letter {
  color: var(--color-accent);
  font-size: 7px;
  font-weight: 700;
}

.line {
  width: 60%;
  height: 3px;
  border-radius: 2px;
  background: var(--color-border-strong);
}

.more {
  width: 28%;
  height: 3px;
  margin-top: 3px;
  border-radius: 2px;
  background: var(--color-text-subtle);
}
</style>
