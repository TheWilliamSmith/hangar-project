<script setup lang="ts">
import { CornerDownLeft, Folder, FolderTree, Pin, Search } from 'lucide-vue-next'
import { computed, nextTick, ref, watch } from 'vue'
import type { OpenTarget } from '../../../shared/types/launch'
import type { Project, ProjectNode } from '../../../shared/types/project'
import { paletteEntries, searchEntries } from '../../utils/layout/search'

const RESULT_LIMIT = 8

const props = defineProps<{
  open: boolean
  projects: ProjectNode[]
}>()

const emit = defineEmits<{
  close: []
  launch: [project: Project, target: OpenTarget]
}>()

const query = ref('')
const active = ref(0)
const input = ref<HTMLInputElement | null>(null)

const entries = computed(() => paletteEntries(props.projects))
const results = computed(() => searchEntries(entries.value, query.value, RESULT_LIMIT))

watch(
  () => props.open,
  async (value) => {
    if (!value) {
      return
    }
    query.value = ''
    active.value = 0
    await nextTick()
    input.value?.focus()
  },
  { immediate: true },
)

watch(query, () => {
  active.value = 0
})

function targetFor(event: KeyboardEvent | MouseEvent): OpenTarget {
  if (event.shiftKey) {
    return 'warp-window'
  }
  if (event.metaKey || event.ctrlKey) {
    return 'warp-tab'
  }
  return 'vscode'
}

function launch(project: Project, target: OpenTarget): void {
  emit('launch', project, target)
  emit('close')
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault()
    emit('close')
  }
  else if (event.key === 'ArrowDown') {
    event.preventDefault()
    active.value = results.value.length ? (active.value + 1) % results.value.length : 0
  }
  else if (event.key === 'ArrowUp') {
    event.preventDefault()
    active.value = results.value.length ? (active.value - 1 + results.value.length) % results.value.length : 0
  }
  else if (event.key === 'Enter') {
    event.preventDefault()
    const entry = results.value[active.value]
    if (entry) {
      launch(entry.project, targetFor(event))
    }
  }
}
</script>

<template>
  <Teleport to="body" :disabled="!open">
    <div v-if="open" class="overlay" @mousedown.self="emit('close')">
      <section class="palette" role="dialog" aria-modal="true" aria-label="Search projects">
        <label class="search">
          <Search :size="17" />
          <input
            ref="input"
            v-model="query"
            type="text"
            name="palette"
            placeholder="Search projects…"
            autocomplete="off"
            spellcheck="false"
            role="combobox"
            aria-controls="palette-results"
            :aria-activedescendant="results.length ? `palette-option-${active}` : undefined"
            @keydown="onKeydown"
          >
          <kbd class="kbd">esc</kbd>
        </label>

        <ul v-if="results.length" id="palette-results" class="results" role="listbox">
          <li
            v-for="(entry, index) in results"
            :id="`palette-option-${index}`"
            :key="entry.project.id"
            role="option"
            class="result"
            :class="{ active: index === active }"
            :aria-selected="index === active"
            data-testid="palette-result"
            @mousemove="active = index"
            @click="launch(entry.project, targetFor($event))"
          >
            <span class="result-icon" :class="{ group: entry.group }">
              <FolderTree v-if="entry.group" :size="15" />
              <Folder v-else :size="15" />
            </span>
            <span class="result-text">
              <span class="result-name">
                {{ entry.project.name }}
                <Pin v-if="entry.project.pinned" :size="11" class="pin" aria-label="Pinned" />
              </span>
              <span v-if="entry.trail.length" class="result-trail">{{ entry.trail.join(' / ') }}</span>
            </span>
            <CornerDownLeft v-if="index === active" :size="14" class="result-enter" />
          </li>
        </ul>
        <p v-else class="no-result">No project matches "{{ query }}".</p>

        <footer class="hints">
          <span><kbd class="kbd">↵</kbd> VS Code</span>
          <span><kbd class="kbd">⌘</kbd><kbd class="kbd">↵</kbd> Warp tab</span>
          <span><kbd class="kbd">⇧</kbd><kbd class="kbd">↵</kbd> Warp window</span>
          <span><kbd class="kbd">↑</kbd><kbd class="kbd">↓</kbd> Navigate</span>
        </footer>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  justify-content: center;
  padding: 14vh 24px 24px;
  background: var(--color-overlay);
  backdrop-filter: blur(4px);
  animation: palette-fade var(--duration-base) ease backwards;
}

.palette {
  display: flex;
  flex-direction: column;
  width: min(620px, 100%);
  max-height: 70vh;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  background: var(--color-surface);
  box-shadow: var(--shadow-dialog);
  align-self: flex-start;
  animation: palette-in 0.3s var(--ease-out) backwards;
}

@keyframes palette-fade {
  from {
    opacity: 0;
  }
}

@keyframes palette-in {
  from {
    opacity: 0;
    scale: 0.97;
    translate: 0 -10px;
  }
}

.search {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 18px;
  border-bottom: 1px solid var(--color-border);
  color: var(--color-text-subtle);
}

.search input {
  flex: 1;
  height: 56px;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--color-text);
  font-size: 16px;
}

.results {
  display: grid;
  gap: 2px;
  margin: 0;
  padding: 8px;
  overflow-y: auto;
  list-style: none;
}

.result {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 10px;
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: background var(--duration-fast) ease;
}

.result.active {
  background: var(--color-surface-hover);
}

.result-icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: var(--radius-sm);
  background: var(--color-surface-muted);
  color: var(--color-text-muted);
}

.result-icon.group {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.result-text {
  display: grid;
  flex: 1;
  min-width: 0;
}

.result-name {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 500;
}

.result-trail {
  overflow: hidden;
  color: var(--color-text-subtle);
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pin {
  color: var(--color-accent);
}

.result-enter {
  color: var(--color-text-subtle);
}

.no-result {
  padding: 28px 18px;
  color: var(--color-text-muted);
  text-align: center;
}

.hints {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  padding: 10px 18px;
  border-top: 1px solid var(--color-border);
  background: var(--color-surface-muted);
  color: var(--color-text-muted);
  font-size: 12px;
}

.hints span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
</style>
