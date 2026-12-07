<script setup lang="ts">
import { computed } from 'vue'
import type { RemoteRepository } from '../../shared/types/insight'
import type { Project } from '../../shared/types/project'
import type { Shortcut } from '../../shared/types/settings'
import { LOCAL_SHORTCUT_META, shortcutAriaLabel, shortcutTitle, visibleShortcuts } from '../utils/shortcuts'
import RemoteIcon from './RemoteIcon.vue'

const props = defineProps<{
  project: Project
  shortcuts: Shortcut[]
  remote: RemoteRepository | null
  variant: 'card' | 'icon'
}>()

const emit = defineEmits<{
  action: [shortcut: Shortcut, project: Project]
}>()

const visible = computed(() => visibleShortcuts(props.shortcuts, props.remote))
const iconSize = computed(() => (props.variant === 'card' ? 16 : 15))
</script>

<template>
  <div v-if="visible.length" class="shortcuts" :class="variant">
    <button
      v-for="(shortcut, index) in visible"
      :key="shortcut"
      type="button"
      :class="variant === 'card' ? ['card-btn', { primary: index === 0 }] : 'icon-btn'"
      :aria-label="shortcutAriaLabel(shortcut, project.name, remote)"
      :title="shortcutTitle(shortcut, remote)"
      :data-shortcut="shortcut"
      @click.stop="emit('action', shortcut, project)"
    >
      <RemoteIcon v-if="shortcut === 'remote' && remote" :provider="remote.provider" :size="iconSize" />
      <component :is="LOCAL_SHORTCUT_META[shortcut].icon" v-else-if="shortcut !== 'remote'" :size="iconSize" />
    </button>
  </div>
</template>

<style scoped>
.shortcuts {
  display: inline-flex;
  align-items: center;
}

.card {
  gap: 6px;
}

.icon {
  gap: 2px;
}

.card-btn {
  display: inline-grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  color: var(--color-text);
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease;
}

.card-btn:hover {
  border-color: var(--color-border-strong);
  background: var(--color-surface-hover);
}

.card-btn.primary {
  border-color: var(--color-primary);
  background: var(--color-primary);
  color: var(--color-on-primary);
}

.card-btn.primary:hover {
  border-color: var(--color-primary-hover);
  background: var(--color-primary-hover);
}
</style>
