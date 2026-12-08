<script setup lang="ts">
import type { ActivityStatus } from '../../../../shared/types/stats'
import { STATUS_META } from '../../../utils/workspace/stats'

defineProps<{
  status: ActivityStatus
}>()
</script>

<template>
  <span class="chip" :title="STATUS_META[status].hint">
    <span class="chip-dot" :style="{ background: `var(--activity-${status})` }" />
    {{ STATUS_META[status].label }}
  </span>
</template>
