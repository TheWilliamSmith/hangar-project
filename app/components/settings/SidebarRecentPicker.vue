<script setup lang="ts">
import { Clock, EyeOff, History } from 'lucide-vue-next'
import { useSidebarPreferences } from '../../composables/settings/useSidebarPreferences'
import type { ChoiceOption } from '../../types/ui/choices'
import type { RecentSize } from '../../utils/settings/sidebar'
import ChoiceCards from '../ui/ChoiceCards.vue'
import SidebarPreview from './SidebarPreview.vue'

const PREVIEW_ROWS: Record<RecentSize, number> = {
  hidden: 0,
  five: 3,
  ten: 6,
}

const { recent } = useSidebarPreferences()

const options: ChoiceOption<RecentSize>[] = [
  { value: 'hidden', label: 'Hidden', hint: 'No recent list in the sidebar', icon: EyeOff },
  { value: 'five', label: '5 projects', hint: 'The last few projects you opened', icon: Clock },
  { value: 'ten', label: '10 projects', hint: 'A longer history for busy weeks', icon: History },
]
</script>

<template>
  <ChoiceCards v-model="recent" name="sidebar-recent" legend="Recent projects" :options="options">
    <template #preview="{ value }">
      <SidebarPreview :pinned="2" :recent="PREVIEW_ROWS[value]" focus="recent" />
    </template>
  </ChoiceCards>
</template>
