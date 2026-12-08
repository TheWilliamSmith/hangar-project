<script setup lang="ts">
import { Archive } from 'lucide-vue-next'
import { formatDateTime } from '../../utils/ui/format'

defineProps<{
  archivedAt: string
}>()
</script>

<template>
  <span class="archived-badge" :title="`Archived on ${formatDateTime(archivedAt)}`" data-testid="archived-badge">
    <Archive :size="11" />
    Archived
  </span>
</template>

<style scoped>
.archived-badge {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 4px;
  height: 20px;
  padding: 0 7px;
  border-radius: 999px;
  background: var(--color-surface-hover);
  color: var(--color-text-subtle);
  font-size: 11.5px;
  font-weight: 500;
}
</style>
