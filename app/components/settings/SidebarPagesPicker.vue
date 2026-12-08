<script setup lang="ts">
import { useSidebarPreferences } from '../../composables/settings/useSidebarPreferences'
import type { ChoiceOption } from '../../types/ui/choices'
import { NAV_ITEMS } from '../../utils/layout/navigation'
import type { SidebarPage } from '../../utils/settings/sidebar'
import CheckCards from '../ui/CheckCards.vue'
import IconPreview from './IconPreview.vue'

const HINTS: Record<SidebarPage, string> = {
  changes: 'Uncommitted files and unpushed commits',
  running: 'Docker stacks and dev containers',
  stats: 'Your coding activity over time',
  import: 'Scan the projects root for new folders',
}

const { pages } = useSidebarPreferences()

const options: ChoiceOption<SidebarPage>[] = NAV_ITEMS.flatMap(item => (item.page
  ? [{ value: item.page, label: item.label, hint: HINTS[item.page], icon: item.icon }]
  : []))
</script>

<template>
  <CheckCards v-model="pages" name="sidebar-pages" legend="Sidebar menu" :options="options">
    <template #preview="{ option, checked }">
      <IconPreview :icon="option.icon" :muted="!checked" />
    </template>
  </CheckCards>
</template>
