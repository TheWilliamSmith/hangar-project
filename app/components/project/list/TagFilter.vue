<script setup lang="ts">
import { Tags } from 'lucide-vue-next'
import type { TagCount } from '../../../types/project/tags'
import TagChip from '../TagChip.vue'

defineProps<{
  tags: TagCount[]
  active: boolean
}>()

const emit = defineEmits<{
  clear: []
}>()
</script>

<template>
  <nav v-if="tags.length" class="tag-filter" aria-label="Filter by tag" data-testid="tag-filter">
    <span class="tag-filter-label">
      <Tags :size="14" />
      Tags
    </span>
    <TagChip v-for="item in tags" :key="item.tag" :tag="item.tag" :count="item.count" />
    <button v-if="active" type="button" class="tag-filter-clear" data-testid="clear-tags" @click="emit('clear')">Clear</button>
  </nav>
</template>

<style scoped>
.tag-filter {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.tag-filter-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-right: 4px;
  color: var(--color-text-subtle);
  font-size: 12.5px;
}

.tag-filter-clear {
  height: 22px;
  padding: 0 6px;
  border: 0;
  background: transparent;
  color: var(--color-text-muted);
  font-size: 12px;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
}

.tag-filter-clear:hover {
  color: var(--color-text);
}
</style>
