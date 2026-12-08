<script setup lang="ts">
import { Pin, PinOff } from 'lucide-vue-next'
import { useSidebarPreferences } from '../../composables/settings/useSidebarPreferences'
import type { ChoiceOption } from '../../types/ui/choices'
import type { PinnedVisibility } from '../../utils/settings/sidebar'
import ChoiceCards from '../ui/ChoiceCards.vue'
import SidebarPreview from './SidebarPreview.vue'

const PREVIEW_ROWS: Record<PinnedVisibility, number> = {
  shown: 2,
  hidden: 0,
}

const { pinned } = useSidebarPreferences()

const options: ChoiceOption<PinnedVisibility>[] = [
  { value: 'shown', label: 'Shown', hint: 'Pinned projects stay one click away', icon: Pin },
  { value: 'hidden', label: 'Hidden', hint: 'Projects keep their pin, the sidebar hides the list', icon: PinOff },
]
</script>

<template>
  <ChoiceCards v-model="pinned" name="sidebar-pinned" legend="Pinned projects" :options="options">
    <template #preview="{ value }">
      <SidebarPreview :pinned="PREVIEW_ROWS[value]" :recent="3" focus="pinned" />
    </template>
  </ChoiceCards>
</template>
