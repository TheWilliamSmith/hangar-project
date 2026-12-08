<script setup lang="ts">
import AppDialog from './AppDialog.vue'

defineProps<{
  open: boolean
  title: string
  message: string
  confirmLabel: string
  pending: boolean
  error: string | null
}>()

const emit = defineEmits<{
  close: []
  confirm: []
}>()
</script>

<template>
  <AppDialog :open="open" :title="title" @close="emit('close')">
    <div class="body">
      <p class="message">{{ message }}</p>
      <p v-if="error" class="field-error" role="alert">{{ error }}</p>
    </div>
    <footer class="footer">
      <button type="button" class="btn" @click="emit('close')">Cancel</button>
      <button type="button" class="btn btn-danger" :disabled="pending" @click="emit('confirm')">
        {{ confirmLabel }}
      </button>
    </footer>
  </AppDialog>
</template>

<style scoped>
.body {
  display: grid;
  gap: 10px;
  padding: 14px 24px 0;
}

.message {
  color: var(--color-text-muted);
}

.footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 22px 24px 24px;
}
</style>
