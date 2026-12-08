<script setup lang="ts">
import { FolderCheck, TriangleAlert } from 'lucide-vue-next'
import { computed } from 'vue'
import { useHealth } from '../../composables/project/useHealth'
import { FOLDER_STATE_META } from '../../utils/project/health'

const props = withDefaults(defineProps<{
  projectId: string
  compact?: boolean
}>(), {
  compact: false,
})

const { folderState } = useHealth()

const state = computed(() => folderState(props.projectId))
const meta = computed(() => (state.value ? FOLDER_STATE_META[state.value] : null))
const ok = computed(() => state.value === 'available')
</script>

<template>
  <span
    v-if="state && meta"
    class="folder-badge"
    :class="[ok ? 'found' : 'warning', { compact }]"
    :title="`${meta.label}: ${meta.hint}`"
    :role="ok ? undefined : 'status'"
    :aria-label="meta.label"
    :data-state="state"
    data-testid="folder-badge"
  >
    <FolderCheck v-if="ok" :size="compact ? 13 : 14" />
    <TriangleAlert v-else :size="compact ? 12 : 13" />
    <span v-if="!ok || !compact" class="folder-badge-label">{{ compact ? meta.short : meta.label }}</span>
  </span>
</template>

<style scoped>
.folder-badge {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 5px;
  height: 22px;
  padding: 0 8px;
  border-radius: 999px;
  font-family: var(--font-sans);
  font-size: 11.5px;
  font-weight: 500;
  white-space: nowrap;
}

.folder-badge.found {
  background: var(--color-success-soft);
  color: var(--color-success);
}

.folder-badge.warning {
  background: color-mix(in srgb, var(--color-warning) 14%, transparent);
  color: var(--color-warning);
}

.folder-badge.compact {
  height: 20px;
  padding: 0 7px;
  font-size: 11px;
}

.folder-badge.compact.found {
  width: 20px;
  padding: 0;
  justify-content: center;
}
</style>
