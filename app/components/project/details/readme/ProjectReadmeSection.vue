<script setup lang="ts">
import { BookOpen, ChevronDown } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import type { ProjectReadme } from '../../../../../shared/types/readme'
import DetailSection from '../DetailSection.vue'
import ReadmeBlocks from './ReadmeBlocks.vue'

const COLLAPSED_BLOCKS = 8

const props = defineProps<{
  readme: ProjectReadme
}>()

const expanded = ref(false)
const long = computed(() => props.readme.blocks.length > COLLAPSED_BLOCKS)
</script>

<template>
  <DetailSection title="README" :icon="BookOpen">
    <template #actions>
      <span class="file mono">{{ readme.file }}</span>
    </template>

    <p v-if="!readme.blocks.length" class="muted">{{ readme.file }} is empty.</p>
    <div v-else class="readme" :class="{ collapsed: long && !expanded }" data-testid="readme">
      <ReadmeBlocks :blocks="readme.blocks" />
    </div>

    <button
      v-if="long"
      type="button"
      class="btn btn-small toggle"
      :aria-expanded="expanded"
      data-testid="readme-toggle"
      @click="expanded = !expanded"
    >
      <ChevronDown :size="14" class="chevron" :class="{ open: expanded }" />
      {{ expanded ? 'Show less' : 'Show the full README' }}
    </button>
    <p v-if="readme.truncated" class="muted">This README is very long: only its beginning is shown.</p>
  </DetailSection>
</template>

<style scoped>
.file {
  color: var(--color-text-subtle);
  font-size: 12px;
}

.readme {
  max-width: 860px;
  color: var(--color-text-muted);
  font-size: 14px;
  line-height: 1.65;
  overflow-wrap: anywhere;
}

.readme.collapsed {
  max-height: 420px;
  overflow: hidden;
  mask-image: linear-gradient(to bottom, #000 70%, transparent);
}

.toggle {
  justify-self: start;
  height: 32px;
  padding: 0 12px;
  font-size: 13px;
}

.chevron {
  transition: rotate var(--duration-fast) var(--ease-out);
}

.chevron.open {
  rotate: 180deg;
}
</style>
