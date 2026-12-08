<script setup lang="ts">
import { ChevronsDownUp, ChevronsUpDown } from 'lucide-vue-next'

defineProps<{
  canExpand: boolean
  canCollapse: boolean
}>()

const emit = defineEmits<{
  'expand-all': []
  'collapse-all': []
}>()
</script>

<template>
  <div class="tree-controls" role="group" aria-label="Groups">
    <button
      type="button"
      class="icon-btn"
      title="Expand all groups"
      aria-label="Expand all groups"
      :disabled="!canExpand"
      @click="emit('expand-all')"
    >
      <ChevronsUpDown :size="15" />
    </button>
    <button
      type="button"
      class="icon-btn"
      title="Collapse all groups"
      aria-label="Collapse all groups"
      :disabled="!canCollapse"
      @click="emit('collapse-all')"
    >
      <ChevronsDownUp :size="15" />
    </button>
  </div>
</template>

<style scoped>
.tree-controls {
  display: inline-flex;
  gap: 2px;
  padding: 2px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.icon-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.icon-btn:disabled:hover {
  border-color: transparent;
  background: transparent;
  color: var(--color-text-muted);
}
</style>
