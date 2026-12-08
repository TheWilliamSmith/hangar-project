<script setup lang="ts">
import { computed } from 'vue'
import type { RemoteRepository } from '../../../shared/types/insight'
import type { Project } from '../../../shared/types/project'
import type { Shortcut } from '../../../shared/types/settings'
import type { LaunchShortcut } from '../../types/project/shortcuts'
import { LinkIconView } from '../../utils/project/details/link-icons'
import { linkAriaLabel, shortcutAriaLabel, shortcutTitle, visibleShortcuts } from '../../utils/project/shortcuts'
import ShortcutIcon from './ShortcutIcon.vue'

const props = defineProps<{
  project: Project
  shortcuts: Shortcut[]
  remote: RemoteRepository | null
  variant: 'card' | 'icon'
}>()

const emit = defineEmits<{
  action: [shortcut: LaunchShortcut, project: Project]
}>()

const visible = computed(() => visibleShortcuts(props.shortcuts, props.project.links, props.remote))
const iconSize = computed(() => (props.variant === 'card' ? 16 : 15))

function buttonClass(index: number): string | (string | Record<string, boolean>)[] {
  return props.variant === 'card' ? ['card-btn', { primary: index === 0 }] : 'icon-btn'
}
</script>

<template>
  <div v-if="visible.length" class="shortcuts" :class="variant">
    <template v-for="(shortcut, index) in visible" :key="shortcut">
      <template v-if="shortcut === 'links'">
        <a
          v-for="(link, position) in project.links"
          :key="`link-${position}`"
          :href="link.url"
          target="_blank"
          rel="noopener noreferrer"
          :class="buttonClass(index + position)"
          :aria-label="linkAriaLabel(link, project.name)"
          :title="`${link.label} · ${link.url}`"
          data-shortcut="links"
          @click.stop
        >
          <LinkIconView :icon="link.icon" :size="iconSize" />
        </a>
      </template>
      <button
        v-else
        type="button"
        :class="buttonClass(index)"
        :aria-label="shortcutAriaLabel(shortcut, project.name, remote)"
        :title="shortcutTitle(shortcut, remote)"
        :data-shortcut="shortcut"
        @click.stop="emit('action', shortcut, project)"
      >
        <ShortcutIcon :shortcut="shortcut" :remote="remote" :size="iconSize" />
      </button>
    </template>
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
  text-decoration: none;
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
