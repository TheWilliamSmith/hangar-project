<script setup lang="ts">
import { useProjectPreferences } from '../../composables/settings/useProjectPreferences'
import type { ChoiceOption } from '../../types/ui/choices'
import { SHORTCUT_META } from '../../utils/project/shortcuts'
import type { NameAction } from '../../utils/settings/projects'
import ChoiceCards from '../ui/ChoiceCards.vue'
import IconPreview from './IconPreview.vue'

const HINTS: Record<NameAction, string> = {
  'vscode': 'Opens the folder in VS Code',
  'warp-tab': 'Opens a Warp tab in the folder',
  'details': 'Shows the project page in Hangar',
}

const { nameAction } = useProjectPreferences()

const options: ChoiceOption<NameAction>[] = (Object.keys(HINTS) as NameAction[]).map(value => ({
  value,
  label: SHORTCUT_META[value].label,
  hint: HINTS[value],
  icon: SHORTCUT_META[value].icon,
}))
</script>

<template>
  <ChoiceCards v-model="nameAction" name="name-action" legend="Click on a project name" :options="options">
    <template #preview="{ option }">
      <IconPreview :icon="option.icon" />
    </template>
  </ChoiceCards>
</template>
