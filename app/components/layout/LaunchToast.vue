<script setup lang="ts">
import { CircleAlert, CircleCheck, X } from 'lucide-vue-next'
import { computed, onBeforeUnmount, watch } from 'vue'
import { useLauncher } from '../../composables/project/useLauncher'

const ERROR_DISMISS_MS = 6000
const NOTICE_DISMISS_MS = 2400

const { error, notice } = useLauncher()

const toast = computed(() => {
  if (error.value) {
    return { kind: 'error', text: `Could not open the project: ${error.value}` }
  }
  return notice.value ? { kind: 'success', text: notice.value } : null
})

let timer: ReturnType<typeof setTimeout> | undefined

function dismiss(): void {
  error.value = null
  notice.value = null
}

watch(toast, (value) => {
  clearTimeout(timer)
  if (value) {
    timer = setTimeout(dismiss, value.kind === 'error' ? ERROR_DISMISS_MS : NOTICE_DISMISS_MS)
  }
})

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <Transition name="toast">
    <div
      v-if="toast"
      :key="toast.text"
      class="toast"
      :class="toast.kind"
      :role="toast.kind === 'error' ? 'alert' : 'status'"
      data-testid="toast"
    >
      <CircleAlert v-if="toast.kind === 'error'" :size="16" class="toast-icon" />
      <CircleCheck v-else :size="16" class="toast-icon" />
      <span class="toast-text">{{ toast.text }}</span>
      <button type="button" class="icon-btn" aria-label="Dismiss" @click="dismiss">
        <X :size="14" />
      </button>
      <span class="toast-timer" :style="{ animationDuration: `${toast.kind === 'error' ? ERROR_DISMISS_MS : NOTICE_DISMISS_MS}ms` }" />
    </div>
  </Transition>
</template>

<style scoped>
.toast {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 70;
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: 420px;
  padding: 10px 8px 10px 14px;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  box-shadow: var(--shadow-dialog);
  font-size: 13px;
}

.toast-icon {
  flex: none;
}

.success .toast-icon {
  color: var(--color-success);
}

.error {
  border-color: var(--color-danger);
}

.error .toast-icon {
  color: var(--color-danger);
}

.toast-timer {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 2px;
  background: currentcolor;
  opacity: 0.25;
  transform-origin: left;
  animation: toast-timer linear forwards;
}

.success .toast-timer {
  color: var(--color-success);
}

.error .toast-timer {
  color: var(--color-danger);
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity var(--duration-base) var(--ease-out), translate 0.35s var(--ease-spring), scale var(--duration-base) var(--ease-out);
}

.toast-enter-from {
  opacity: 0;
  translate: 0 16px;
  scale: 0.96;
}

.toast-leave-to {
  opacity: 0;
  translate: 0 8px;
}

@keyframes toast-timer {
  to {
    scale: 0 1;
  }
}
</style>
