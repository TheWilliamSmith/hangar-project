<script setup lang="ts">
import { X } from 'lucide-vue-next'
import { computed } from 'vue'
import { useTagFilter } from '../../composables/project/useTagFilter'

const props = defineProps<{
  tag: string
  count?: number
}>()

const filter = useTagFilter()
const active = computed(() => filter.isSelected(props.tag))
const label = computed(() => (active.value ? `Stop filtering by tag ${props.tag}` : `Show projects tagged ${props.tag}`))
</script>

<template>
  <NuxtLink
    :to="filter.toggleLocation(tag)"
    replace
    class="tag tag-chip"
    :class="{ active }"
    :aria-label="label"
    :title="label"
    data-testid="tag-chip"
  >
    {{ tag }}
    <span v-if="count !== undefined" class="tag-count">{{ count }}</span>
    <X v-if="active" :size="11" aria-hidden="true" />
  </NuxtLink>
</template>

<style scoped>
.tag-chip {
  gap: 5px;
  text-decoration: none;
  cursor: pointer;
  transition: border-color var(--duration-fast) ease, background var(--duration-fast) ease, color var(--duration-fast) ease;
}

.tag-chip:hover {
  border-color: var(--color-border-strong);
  color: var(--color-text);
}

.tag-chip.active {
  border-color: var(--color-accent-border);
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.tag-count {
  color: var(--color-text-subtle);
  font-size: 10px;
}

.tag-chip.active .tag-count {
  color: inherit;
}
</style>
