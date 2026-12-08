<script setup lang="ts">
import { keyLabel, LIST_KEY_GROUPS } from '../../../utils/project/list-keys'
import AppDialog from '../../ui/AppDialog.vue'

defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  close: []
}>()
</script>

<template>
  <AppDialog :open="open" wide title="Keyboard shortcuts" description="Work through the project list without the mouse." @close="emit('close')">
    <div class="groups" data-testid="keyboard-help">
      <section v-for="group in LIST_KEY_GROUPS" :key="group.title" class="group">
        <h3 class="mono-label">{{ group.title }}</h3>
        <dl class="bindings">
          <template v-for="binding in group.bindings" :key="binding.command">
            <dt class="keys">
              <kbd v-for="key in binding.keys" :key="key" class="kbd">{{ keyLabel(key) }}</kbd>
            </dt>
            <dd class="label">{{ binding.label }}</dd>
          </template>
        </dl>
      </section>
    </div>
  </AppDialog>
</template>

<style scoped>
.groups {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px 32px;
  padding: 20px 24px 24px;
}

.group {
  display: grid;
  align-content: start;
  gap: 10px;
}

.bindings {
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  gap: 8px 12px;
  margin: 0;
}

.keys {
  display: flex;
  gap: 4px;
}

.label {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 13.5px;
}
</style>
