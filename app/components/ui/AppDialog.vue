<script setup lang="ts">
import { X } from 'lucide-vue-next'
import { onBeforeUnmount, watch } from 'vue'

const props = withDefaults(defineProps<{
  open: boolean
  title: string
  description?: string
  wide?: boolean
}>(), {
  description: undefined,
  wide: false,
})

const emit = defineEmits<{
  close: []
}>()

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    emit('close')
  }
}

watch(
  () => props.open,
  (open) => {
    if (typeof window === 'undefined') {
      return
    }
    if (open) {
      window.addEventListener('keydown', onKeydown)
    }
    else {
      window.removeEventListener('keydown', onKeydown)
    }
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', onKeydown)
  }
})
</script>

<template>
  <Teleport to="body" :disabled="!open">
    <div v-if="open" class="overlay" @mousedown.self="emit('close')">
      <section class="dialog" :class="{ wide }" role="dialog" aria-modal="true" :aria-label="title">
        <header class="dialog-header">
          <div>
            <h2 class="dialog-title">{{ title }}</h2>
            <p v-if="description" class="dialog-description">{{ description }}</p>
          </div>
          <button type="button" class="icon-btn" aria-label="Close" @click="emit('close')">
            <X :size="16" />
          </button>
        </header>
        <slot />
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: grid;
  place-items: center;
  padding: 24px;
  background: var(--color-overlay);
  backdrop-filter: blur(4px);
  animation: overlay-in var(--duration-base) ease backwards;
}

.dialog {
  width: min(520px, 100%);
  max-height: calc(100vh - 48px);
  overflow: auto;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  background: var(--color-surface);
  box-shadow: var(--shadow-dialog);
  animation: dialog-in 0.35s var(--ease-out) backwards;
}

@keyframes overlay-in {
  from {
    opacity: 0;
    backdrop-filter: blur(0);
  }
}

@keyframes dialog-in {
  from {
    opacity: 0;
    scale: 0.95;
    translate: 0 12px;
  }
}

.dialog.wide {
  width: min(720px, 100%);
}

.dialog-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 22px 24px 0;
}

.dialog-title {
  font-size: 17px;
  font-weight: 600;
}

.dialog-description {
  margin-top: 4px;
  color: var(--color-text-muted);
}
</style>
