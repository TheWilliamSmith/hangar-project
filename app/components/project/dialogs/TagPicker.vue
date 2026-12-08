<script setup lang="ts">
import { Check, Plus, Tag, Tags, X } from 'lucide-vue-next'
import { computed, ref, useId, useTemplateRef } from 'vue'
import { tagSchema } from '../../../../shared/schemas/project'
import type { TagCount, TagOption } from '../../../types/project/tags'
import { splitTagInput, tagIssue, tagOptions } from '../../../utils/project/tags'

const RESULT_LIMIT = 50

const props = defineProps<{
  tags: TagCount[]
  invalid?: boolean
}>()

const model = defineModel<string[]>({ required: true })

const id = useId()
const listId = `${id}-tags`
const input = useTemplateRef<HTMLInputElement>('input')
const open = ref(false)
const query = ref('')
const active = ref(0)

const options = computed(() => tagOptions(props.tags, model.value, query.value, RESULT_LIMIT))
const issue = computed(() => tagIssue(query.value))
const activeId = computed(() => (open.value && options.value[active.value] ? `${id}-option-${active.value}` : undefined))

function add(tag: string): void {
  if (!model.value.includes(tag)) {
    model.value = [...model.value, tag]
  }
}

function remove(tag: string): void {
  model.value = model.value.filter(item => item !== tag)
}

function commitQuery(): void {
  const parsed = tagSchema.safeParse(query.value)
  if (parsed.success) {
    add(parsed.data)
    query.value = ''
  }
}

function show(): void {
  open.value = true
  active.value = 0
}

function close(): void {
  commitQuery()
  open.value = false
}

function search(event: Event): void {
  const field = event.target as HTMLInputElement
  const { complete, rest } = splitTagInput(field.value)
  const rejected = complete.filter((part) => {
    const parsed = tagSchema.safeParse(part)
    if (parsed.success) {
      add(parsed.data)
    }
    return !parsed.success
  })
  query.value = rejected[0] ?? rest
  field.value = query.value
  show()
}

function choose(option: TagOption): void {
  if (option.kind === 'tag' && option.picked) {
    remove(option.tag)
  }
  else {
    add(option.tag)
  }
  query.value = ''
  active.value = 0
}

function move(step: number): void {
  if (!open.value) {
    show()
    return
  }
  const count = options.value.length
  active.value = count ? (active.value + step + count) % count : 0
}

function confirm(event: KeyboardEvent): void {
  const option = open.value ? options.value[active.value] : undefined
  if (!option && !query.value) {
    return
  }
  event.preventDefault()
  if (option) {
    choose(option)
    return
  }
  commitQuery()
}

function escape(event: KeyboardEvent): void {
  if (open.value) {
    event.stopPropagation()
    open.value = false
  }
}

function removeLast(): void {
  const last = model.value.at(-1)
  if (!query.value && last) {
    remove(last)
  }
}

function countLabel(count: number): string {
  return count ? `${count} project${count > 1 ? 's' : ''}` : 'New'
}
</script>

<template>
  <div class="combobox">
    <div class="control tag-control" :class="{ invalid: invalid || issue, open }" @click="input?.focus()">
      <Tags :size="15" class="control-icon" />
      <span v-for="tag in model" :key="tag" class="tag picked" data-testid="picked-tag">
        {{ tag }}
        <button type="button" class="unpick" :aria-label="`Remove tag ${tag}`" @mousedown.prevent @click.stop="remove(tag)">
          <X :size="11" />
        </button>
      </span>
      <input
        :id="id"
        ref="input"
        :value="query"
        name="tags"
        class="control-input"
        role="combobox"
        aria-label="Tags"
        aria-autocomplete="list"
        :aria-expanded="open"
        :aria-controls="listId"
        :aria-activedescendant="activeId"
        :placeholder="model.length ? 'Add a tag' : 'Search or create tags'"
        autocomplete="off"
        spellcheck="false"
        @focus="show"
        @input="search"
        @blur="close"
        @keydown.down.prevent="move(1)"
        @keydown.up.prevent="move(-1)"
        @keydown.enter="confirm"
        @keydown.esc="escape"
        @keydown.backspace="removeLast"
      >
    </div>
    <ul v-if="open" :id="listId" class="results" role="listbox" aria-label="Tags" aria-multiselectable="true">
      <li
        v-for="(option, index) in options"
        :id="`${id}-option-${index}`"
        :key="`${option.kind}-${option.tag}`"
        class="result"
        :class="{ active: index === active }"
        role="option"
        :aria-selected="option.kind === 'tag' && option.picked"
        data-testid="tag-result"
        @mousedown.prevent
        @mousemove="active = index"
        @click="choose(option)"
      >
        <span class="result-icon" :class="{ accent: option.kind === 'create' || option.picked }">
          <Plus v-if="option.kind === 'create'" :size="15" />
          <Check v-else-if="option.picked" :size="15" />
          <Tag v-else :size="15" />
        </span>
        <span class="result-text">
          <span class="result-name">
            <template v-if="option.kind === 'create'">Create "{{ option.tag }}"</template>
            <template v-else>{{ option.tag }}</template>
          </span>
        </span>
        <span v-if="option.kind === 'tag'" class="result-count">{{ countLabel(option.count) }}</span>
      </li>
      <li v-if="issue" class="empty issue">{{ issue }}</li>
      <li v-else-if="!options.length" class="empty">No tag yet: type one to create it.</li>
    </ul>
  </div>
</template>

<style scoped src="../../ui/combobox.css"></style>

<style scoped>
.tag-control {
  flex-wrap: wrap;
  gap: 6px;
  padding: 4px 6px 4px 12px;
  cursor: text;
}

.tag-control .control-input {
  flex: 1 0 120px;
  min-height: 30px;
}

.picked {
  gap: 2px;
  padding-right: 2px;
  border-color: var(--color-accent-border);
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.unpick {
  display: grid;
  width: 18px;
  height: 18px;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: none;
  color: inherit;
  cursor: pointer;
}

.unpick:hover {
  background: var(--color-accent-border);
}

.result-name {
  font-family: var(--font-mono);
  font-size: 13px;
}

.result-count {
  flex: none;
  color: var(--color-text-subtle);
  font-size: 12px;
}

.issue {
  color: var(--color-danger);
}
</style>
