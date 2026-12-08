<script setup lang="ts">
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'
import type { PageRange } from '../../types/ui/pagination'

defineProps<{
  pages: number
  range: PageRange
  label: string
}>()

const page = defineModel<number>('page', { required: true })
</script>

<template>
  <nav v-if="pages > 1" class="pagination" :aria-label="`${label} pages`" data-testid="pagination">
    <span class="pagination-range">{{ range.first }}–{{ range.last }} of {{ range.total }}</span>
    <div class="pagination-controls">
      <button
        type="button"
        class="icon-btn"
        aria-label="Previous page"
        :disabled="page <= 1"
        data-testid="previous-page"
        @click="page -= 1"
      >
        <ChevronLeft :size="14" />
      </button>
      <span class="pagination-page mono" aria-live="polite">{{ page }} / {{ pages }}</span>
      <button
        type="button"
        class="icon-btn"
        aria-label="Next page"
        :disabled="page >= pages"
        data-testid="next-page"
        @click="page += 1"
      >
        <ChevronRight :size="14" />
      </button>
    </div>
  </nav>
</template>

<style scoped>
.pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  color: var(--color-text-subtle);
  font-size: 12.5px;
}

.pagination-controls {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.pagination-page {
  min-width: 44px;
  font-size: 12px;
  text-align: center;
}

.icon-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>
