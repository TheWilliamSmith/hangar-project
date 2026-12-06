<script setup lang="ts">
import { ChevronRight } from 'lucide-vue-next'

defineProps<{
  name: string
  expanded: boolean
}>()

const emit = defineEmits<{
  toggle: []
}>()
</script>

<template>
  <button
    type="button"
    class="group-toggle"
    :class="{ expanded }"
    :aria-expanded="expanded"
    :aria-label="`${expanded ? 'Collapse' : 'Expand'} ${name}`"
    @click.stop="emit('toggle')"
  >
    <ChevronRight :size="14" />
  </button>
</template>

<style scoped>
.group-toggle {
  display: grid;
  flex: none;
  place-items: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--color-text-subtle);
  cursor: pointer;
  transition: transform 0.15s ease, background 0.15s ease;
}

.group-toggle:hover {
  background: var(--color-surface-hover);
  color: var(--color-text);
}

.group-toggle.expanded {
  transform: rotate(90deg);
}
</style>
