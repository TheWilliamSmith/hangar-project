<script setup lang="ts">
import { Eye, EyeOff } from 'lucide-vue-next'
import { useWorkspacePreferences } from '../../composables/settings/useWorkspacePreferences'
import type { ChoiceOption } from '../../types/ui/choices'
import type { HiddenChanges } from '../../utils/settings/workspace'
import ChoiceCards from '../ui/ChoiceCards.vue'
import IconPreview from './IconPreview.vue'

const { hiddenChanges } = useWorkspacePreferences()

const options: ChoiceOption<HiddenChanges>[] = [
  { value: 'hidden', label: 'Hidden', hint: 'Projects you hid stay out of the list', icon: EyeOff },
  { value: 'shown', label: 'Shown', hint: 'Show hidden is on when the page opens', icon: Eye },
]
</script>

<template>
  <ChoiceCards v-model="hiddenChanges" name="hidden-changes" legend="Hidden projects" :options="options">
    <template #preview="{ option, value }">
      <IconPreview :icon="option.icon" :muted="value === 'hidden'" />
    </template>
  </ChoiceCards>
</template>
