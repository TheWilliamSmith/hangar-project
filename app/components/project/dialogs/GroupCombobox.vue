<script setup lang="ts">
import { FolderCheck, FolderTree, Search, X } from 'lucide-vue-next'
import { computed, ref, useId } from 'vue'
import type { GroupOption } from '../../../types/project/projects'
import { rankGroups } from '../../../utils/project/groups'
import { displayPath } from '../../../utils/project/projects'

const RESULT_LIMIT = 50

const props = defineProps<{
  groups: GroupOption[]
  folder: string
  invalid?: boolean
}>()

const model = defineModel<string>({ required: true })

const id = useId()
const listId = `${id}-groups`
const open = ref(false)
const query = ref('')
const active = ref(0)

const selected = computed(() => props.groups.find(group => group.id === model.value) ?? null)
const results = computed(() => rankGroups(props.groups, query.value, props.folder, RESULT_LIMIT))
const shown = computed(() => (open.value ? query.value : selected.value?.name ?? ''))
const activeId = computed(() => (open.value && results.value[active.value] ? `${id}-option-${active.value}` : undefined))

function show(): void {
  open.value = true
  query.value = ''
  active.value = 0
}

function close(): void {
  open.value = false
  query.value = ''
}

function search(event: Event): void {
  query.value = (event.target as HTMLInputElement).value
  open.value = true
  active.value = 0
}

function choose(group: GroupOption | null): void {
  model.value = group?.id ?? ''
  close()
}

function move(step: number): void {
  if (!open.value) {
    show()
    return
  }
  const count = results.value.length
  active.value = count ? (active.value + step + count) % count : 0
}

function escape(event: KeyboardEvent): void {
  if (open.value) {
    event.stopPropagation()
    close()
  }
}

function confirm(): void {
  if (open.value && results.value[active.value]) {
    choose(results.value[active.value] ?? null)
  }
}
</script>

<template>
  <div class="combobox">
    <div class="control" :class="{ invalid, open }">
      <Search :size="15" class="control-icon" />
      <input
        :id="id"
        :value="shown"
        name="parentId"
        class="control-input"
        role="combobox"
        aria-label="Group"
        aria-autocomplete="list"
        :aria-expanded="open"
        :aria-controls="listId"
        :aria-activedescendant="activeId"
        :placeholder="selected ? selected.name : 'No group: type a name to search'"
        autocomplete="off"
        spellcheck="false"
        @focus="show"
        @input="search"
        @blur="close"
        @keydown.down.prevent="move(1)"
        @keydown.up.prevent="move(-1)"
        @keydown.enter.prevent="confirm"
        @keydown.esc="escape"
      >
      <button v-if="selected" type="button" class="clear" aria-label="Remove from the group" title="No group" @mousedown.prevent @click="choose(null)">
        <X :size="14" />
      </button>
    </div>
    <ul v-if="open" :id="listId" class="results" role="listbox" aria-label="Groups">
      <li
        v-for="(group, index) in results"
        :id="`${id}-option-${index}`"
        :key="group.id"
        class="result"
        :class="{ active: index === active }"
        role="option"
        :aria-selected="group.id === model"
        data-testid="group-result"
        @mousedown.prevent
        @mousemove="active = index"
        @click="choose(group)"
      >
        <span class="result-icon" :class="{ fits: group.fits }">
          <FolderCheck v-if="group.fits" :size="15" />
          <FolderTree v-else :size="15" />
        </span>
        <span class="result-text">
          <span class="result-name">
            {{ group.name }}
            <span v-if="group.trail.length" class="result-trail">{{ group.trail.join(' › ') }}</span>
          </span>
          <span class="result-path mono">{{ displayPath(group.path) }}</span>
        </span>
        <span v-if="group.fits" class="result-badge">Contains the folder</span>
      </li>
      <li v-if="!results.length" class="empty">No group matches "{{ query.trim() }}".</li>
    </ul>
  </div>
</template>

<style scoped>
.combobox {
  display: grid;
  gap: 6px;
}

.control {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 40px;
  padding: 0 6px 0 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  transition: border-color var(--duration-fast) ease, box-shadow var(--duration-fast) ease;
}

.control:focus-within {
  border-color: var(--color-accent);
  box-shadow: 0 0 0 3px var(--color-accent-soft);
}

.control.invalid {
  border-color: var(--color-danger);
}

.control-icon {
  flex: none;
  color: var(--color-text-subtle);
}

.control-input {
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: 0;
  border: 0;
  background: none;
  outline: none;
}

.control-input::placeholder {
  color: var(--color-text-subtle);
}

.clear {
  display: grid;
  flex: none;
  width: 28px;
  height: 28px;
  place-items: center;
  border: 0;
  border-radius: var(--radius-sm);
  background: none;
  color: var(--color-text-muted);
  cursor: pointer;
}

.clear:hover {
  background: var(--color-surface-hover);
  color: var(--color-text);
}

.results {
  display: grid;
  gap: 2px;
  max-height: 248px;
  margin: 0;
  padding: 6px;
  overflow-y: auto;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  box-shadow: var(--shadow-card);
  list-style: none;
}

.result {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 7px 8px;
  border-radius: var(--radius-sm);
  cursor: pointer;
}

.result.active {
  background: var(--color-surface-hover);
}

.result[aria-selected="true"] .result-name {
  color: var(--color-accent);
}

.result-icon {
  display: grid;
  flex: none;
  width: 28px;
  height: 28px;
  place-items: center;
  border-radius: var(--radius-sm);
  background: var(--color-surface-muted);
  color: var(--color-text-muted);
}

.result-icon.fits {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.result-text {
  display: grid;
  flex: 1;
  min-width: 0;
}

.result-name {
  overflow: hidden;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.result-trail {
  margin-left: 6px;
  color: var(--color-text-subtle);
  font-size: 12px;
  font-weight: 400;
}

.result-path {
  overflow: hidden;
  color: var(--color-text-subtle);
  font-size: 11.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.result-badge {
  flex: none;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--color-accent-soft);
  color: var(--color-accent-strong);
  font-size: 11px;
  font-weight: 500;
}

.empty {
  padding: 10px 8px;
  color: var(--color-text-muted);
  font-size: 13px;
}
</style>
