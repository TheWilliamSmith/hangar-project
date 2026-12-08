<script setup lang="ts">
import type { RemoteRepository } from '../../../shared/types/insight'
import type { Shortcut } from '../../../shared/types/settings'
import { RemoteIcon } from '../../utils/project/brand-icons'
import { SHORTCUT_META } from '../../utils/project/shortcuts'

withDefaults(defineProps<{
  shortcut: Shortcut
  remote?: RemoteRepository | null
  size?: number
}>(), {
  remote: null,
  size: 16,
})
</script>

<template>
  <RemoteIcon v-if="shortcut === 'remote'" :provider="remote?.provider ?? 'other'" :size="size" />
  <component :is="SHORTCUT_META[shortcut].icon" v-else :size="size" />
</template>
