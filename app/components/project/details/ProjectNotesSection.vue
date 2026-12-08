<script setup lang="ts">
import { NotebookPen, Pencil } from 'lucide-vue-next'
import { nextTick, reactive, toRef, useTemplateRef } from 'vue'
import { MAX_NOTES_LENGTH } from '../../../../shared/types/notes'
import type { Project } from '../../../../shared/types/project'
import { useProjectNotes } from '../../../composables/project/useProjectNotes'
import { useDateFormat } from '../../../composables/settings/useDateFormat'
import { formatDateTime } from '../../../utils/ui/format'
import DetailSection from './DetailSection.vue'

const props = defineProps<{
  project: Project
  now: Date
}>()

const notes = reactive(useProjectNotes(toRef(props, 'project')))
const input = useTemplateRef<HTMLTextAreaElement>('input')
const limit = MAX_NOTES_LENGTH.toLocaleString('en')

async function edit(): Promise<void> {
  notes.edit()
  await nextTick()
  input.value?.focus()
}

function leave(): void {
  if (!notes.dirty) {
    notes.cancel()
  }
}

const when = useDateFormat()
</script>

<template>
  <DetailSection title="Notes" :icon="NotebookPen">
    <template #actions>
      <div class="head-actions">
        <span
          v-if="project.notesUpdatedAt && !notes.editing"
          class="edited"
          :title="formatDateTime(project.notesUpdatedAt)"
          data-testid="notes-edited"
        >
          Edited {{ when(project.notesUpdatedAt, now) }}
        </span>
        <button
          v-if="project.notes && !notes.editing"
          type="button"
          class="icon-btn"
          aria-label="Edit notes"
          title="Edit notes"
          data-testid="edit-notes"
          @click="edit"
        >
          <Pencil :size="15" />
        </button>
      </div>
    </template>

    <form v-if="notes.editing" class="editor" @submit.prevent="notes.save">
      <textarea
        ref="input"
        v-model="notes.draft"
        class="input notes-input"
        :class="{ invalid: notes.tooLong }"
        aria-label="Project notes"
        placeholder="Where you left off, next steps, things to remember…"
        data-testid="notes-input"
        @keydown.meta.enter.prevent="notes.save"
        @keydown.ctrl.enter.prevent="notes.save"
        @keydown.esc="leave"
      />
      <p v-if="notes.error" class="field-error" role="alert">{{ notes.error }}</p>
      <footer class="editor-footer">
        <span class="field-hint">
          <kbd class="kbd">⌘</kbd> <kbd class="kbd">Enter</kbd> to save
        </span>
        <span class="count mono" :class="{ over: notes.tooLong }" data-testid="notes-count">{{ notes.length.toLocaleString('en') }} / {{ limit }}</span>
        <span class="spacer" />
        <button type="button" class="btn" @click="notes.cancel">Cancel</button>
        <button type="submit" class="btn btn-primary" :disabled="notes.pending || notes.tooLong" data-testid="save-notes">Save</button>
      </footer>
    </form>

    <p v-else-if="project.notes" class="notes-text" data-testid="notes-text">{{ project.notes }}</p>

    <button v-else type="button" class="notes-empty" data-testid="add-notes" @click="edit">
      <NotebookPen :size="16" />
      Add a note: where you left off, next steps, things to remember.
    </button>
  </DetailSection>
</template>

<style scoped>
.head-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.edited {
  color: var(--color-text-subtle);
  font-size: 12px;
}

.editor {
  display: grid;
  gap: 12px;
}

.notes-input {
  height: auto;
  font: inherit;
  min-height: 140px;
  max-height: 480px;
  padding: 10px 12px;
  line-height: 1.55;
  resize: vertical;
  field-sizing: content;
}

.editor-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.count {
  color: var(--color-text-subtle);
  font-size: 11.5px;
}

.count.over {
  color: var(--color-danger);
}

.spacer {
  flex: 1 1 auto;
}

.notes-text {
  margin: 0;
  max-height: 360px;
  overflow: auto;
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.notes-empty {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 14px 16px;
  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--color-text-muted);
  font-size: 13.5px;
  text-align: left;
  cursor: pointer;
  transition: border-color var(--duration-fast) ease, color var(--duration-fast) ease, background var(--duration-fast) ease;
}

.notes-empty:hover {
  border-color: var(--color-accent);
  background: var(--color-accent-soft);
  color: var(--color-text);
}
</style>
