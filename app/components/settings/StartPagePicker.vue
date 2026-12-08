<script setup lang="ts">
import { useWorkspacePreferences } from '../../composables/settings/useWorkspacePreferences'
import type { ChoiceOption } from '../../types/ui/choices'
import { NAV_ITEMS } from '../../utils/layout/navigation'
import { START_PAGES, startPath, type StartPage } from '../../utils/settings/workspace'
import ChoiceCards from '../ui/ChoiceCards.vue'
import IconPreview from './IconPreview.vue'

const HINTS: Record<StartPage, string> = {
  projects: 'Your whole workspace',
  changes: 'What is waiting for a commit or a push',
  running: 'What is up right now',
  stats: 'How the weeks went',
}

const { startPage } = useWorkspacePreferences()

const options: ChoiceOption<StartPage>[] = NAV_ITEMS.flatMap((item) => {
  const value = START_PAGES.find(page => startPath(page) === item.to)
  return value ? [{ value, label: item.label, hint: HINTS[value], icon: item.icon }] : []
})
</script>

<template>
  <ChoiceCards v-model="startPage" name="start-page" legend="Start page" :options="options">
    <template #preview="{ option }">
      <IconPreview :icon="option.icon" />
    </template>
  </ChoiceCards>
</template>
