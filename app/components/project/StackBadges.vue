<script setup lang="ts">
import { computed } from 'vue'
import type { StackId } from '../../../shared/types/stack'
import { STACK_META, stackColor } from '../../utils/project/stacks'

const props = withDefaults(defineProps<{
  stacks: StackId[]
  max?: number
  nowrap?: boolean
}>(), {
  max: 3,
  nowrap: false,
})

const visible = computed(() => props.stacks.slice(0, props.max))
const hidden = computed(() => props.stacks.slice(props.max))
const hiddenLabels = computed(() => hidden.value.map(id => STACK_META[id].label).join(', '))
</script>

<template>
  <div v-if="stacks.length" class="stack-badges" :class="{ nowrap }">
    <span v-for="id in visible" :key="id" class="stack-badge" data-testid="stack-badge">
      <span class="stack-dot" :style="{ background: stackColor(id) }" />
      {{ STACK_META[id].label }}
    </span>
    <span v-if="hidden.length" class="stack-more" :title="hiddenLabels">+{{ hidden.length }}</span>
  </div>
</template>

<style scoped>
.stack-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  min-width: 0;
}

.stack-badges.nowrap {
  flex-wrap: nowrap;
  overflow: hidden;
}

.stack-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 22px;
  padding: 0 8px 0 7px;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  background: var(--color-surface);
  color: var(--color-text);
  font-size: 11.5px;
  font-weight: 500;
  white-space: nowrap;
}

.stack-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.stack-more {
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 7px;
  border-radius: 999px;
  background: var(--color-surface-hover);
  color: var(--color-text-muted);
  font-size: 11px;
  cursor: default;
}
</style>
