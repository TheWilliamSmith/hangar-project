<script setup lang="ts">
import { computed } from 'vue'
import type { StackId } from '../../../shared/types/stack'
import { STACK_META, stackColor } from '../../utils/project/stacks'

const props = defineProps<{
  stack: StackId | null
}>()

const meta = computed(() => (props.stack ? STACK_META[props.stack] : null))
</script>

<template>
  <div
    class="tech-art"
    aria-hidden="true"
    :style="{ '--tech': stack ? stackColor(stack) : 'var(--color-text-subtle)' }"
    :data-stack="stack ?? 'none'"
  >
    <svg v-if="meta" class="logo" viewBox="0 0 24 24" data-testid="tech-logo">
      <path :d="meta.icon" />
    </svg>
  </div>
</template>

<style scoped>
.tech-art {
  position: relative;
  width: 100%;
  height: 100%;
  background: radial-gradient(
    circle at calc(100% - 76px) 50%,
    color-mix(in srgb, var(--tech) 14%, transparent) 0,
    color-mix(in srgb, var(--tech) 5%, transparent) 90px,
    transparent 170px
  );
}

.tech-art::before {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(color-mix(in srgb, var(--tech) 45%, transparent) 1px, transparent 1.5px);
  background-size: 14px 14px;
  background-position: right 7px center;
  content: "";
  mask-image: radial-gradient(circle at calc(100% - 76px) 50%, #000 0, transparent 190px);
  opacity: 0.55;
}

.logo {
  position: absolute;
  top: 50%;
  right: 52px;
  width: 48px;
  height: 48px;
  fill: var(--tech);
  filter: drop-shadow(0 6px 14px color-mix(in srgb, var(--tech) 30%, transparent));
  translate: 0 -50%;
}
</style>
