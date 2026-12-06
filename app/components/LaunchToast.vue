<script setup lang="ts">
import { X } from 'lucide-vue-next'
import { onBeforeUnmount, watch } from 'vue'

const DISMISS_AFTER_MS = 6000

const { error } = useLauncher()

let timer: ReturnType<typeof setTimeout> | undefined

function dismiss(): void {
  error.value = null
}

watch(error, (value) => {
  clearTimeout(timer)
  if (value) {
    timer = setTimeout(dismiss, DISMISS_AFTER_MS)
  }
})

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div v-if="error" class="toast banner banner-danger" role="alert">
    <span>Could not open the project: {{ error }}</span>
    <button type="button" class="icon-btn" aria-label="Dismiss" @click="dismiss">
      <X :size="14" />
    </button>
  </div>
</template>

<style scoped>
.toast {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 70;
  display: flex;
  align-items: center;
  gap: 12px;
  max-width: 420px;
  box-shadow: var(--shadow-dialog);
}
</style>
