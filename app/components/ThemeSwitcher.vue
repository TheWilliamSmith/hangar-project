<script setup lang="ts">
import { Monitor, Moon, Sun } from 'lucide-vue-next'
import type { Theme } from '../utils/theme'
import SegmentedControl from './SegmentedControl.vue'

const theme = useTheme()

const options: { value: Theme, label: string, icon: typeof Sun }[] = [
  { value: 'system', label: 'Auto', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
]
</script>

<template>
  <SegmentedControl v-model="theme" label="Theme" :options="options" class="theme-switcher" />
</template>

<style scoped>
.theme-switcher {
  display: flex;
}

.theme-switcher :deep(.segment) {
  flex: 1;
  justify-content: center;
}
</style>
