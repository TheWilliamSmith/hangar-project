<script setup lang="ts">
import { Pencil, Play, Plus, X } from 'lucide-vue-next'
import { toRef } from 'vue'
import type { Project } from '../../../../shared/types/project'
import { RUN_COMMAND_MAX_LENGTH } from '../../../../shared/types/run'
import { useProjectRun } from '../../../composables/project/useProjectRun'
import SkeletonFacts from '../../skeletons/SkeletonFacts.vue'
import DetailSection from './DetailSection.vue'

const props = defineProps<{
  project: Project
  suggestions: string[]
  loading: boolean
}>()

const emit = defineEmits<{
  run: []
}>()

const run = useProjectRun(toRef(props, 'project'), toRef(props, 'suggestions'))
</script>

<template>
  <DetailSection title="Run" :icon="Play">
    <template #actions>
      <div class="head-actions">
        <button
          v-if="!run.editing"
          type="button"
          class="icon-btn"
          aria-label="Edit run commands"
          title="Edit run commands"
          data-testid="edit-run"
          @click="run.edit"
        >
          <Pencil :size="15" />
        </button>
        <button
          type="button"
          class="btn btn-primary btn-run"
          :disabled="!run.planned.length || run.editing"
          data-testid="run-project"
          @click="emit('run')"
        >
          <Play :size="14" />
          Run in Warp
        </button>
      </div>
    </template>

    <SkeletonFacts v-if="loading && !run.custom.length && !run.editing" :rows="1" />

    <form v-else-if="run.editing" class="editor" novalidate @submit.prevent="run.submit">
      <p class="hint">Each command opens in its own Warp pane, in the project folder.</p>
      <ol class="fields">
        <li v-for="(_, index) in run.draft" :key="index" class="field">
          <div class="field-row">
            <span class="prompt mono" aria-hidden="true">$</span>
            <input
              v-model="run.draft[index]"
              class="input mono"
              :class="{ invalid: run.check.errors[index] }"
              :aria-label="`Command for pane ${index + 1}`"
              :aria-invalid="Boolean(run.check.errors[index])"
              placeholder="pnpm dev"
              :maxlength="RUN_COMMAND_MAX_LENGTH"
              spellcheck="false"
              autocomplete="off"
              data-testid="run-command-input"
            >
            <button
              type="button"
              class="icon-btn"
              :aria-label="`Remove pane ${index + 1}`"
              title="Remove"
              @click="run.removePane(index)"
            >
              <X :size="14" />
            </button>
          </div>
          <p v-if="run.check.errors[index]" class="field-error">{{ run.check.errors[index] }}</p>
        </li>
      </ol>

      <div v-if="run.extraSuggestions.length" class="suggestions">
        <span class="suggestions-label">Detected</span>
        <button
          v-for="command in run.extraSuggestions"
          :key="command"
          type="button"
          class="suggestion mono"
          :disabled="run.full"
          data-testid="run-suggestion"
          @click="run.addSuggestion(command)"
        >
          <Plus :size="12" />
          {{ command }}
        </button>
      </div>

      <p v-if="run.error" class="field-error" role="alert">{{ run.error }}</p>

      <footer class="editor-footer">
        <button type="button" class="btn" :disabled="run.full" @click="run.addPane">
          <Plus :size="14" />
          Add pane
        </button>
        <span class="spacer" />
        <button v-if="run.custom.length && suggestions.length" type="button" class="btn" :disabled="run.pending" @click="run.resetToDetected">
          Use detected
        </button>
        <button type="button" class="btn" @click="run.cancel">Cancel</button>
        <button type="submit" class="btn btn-primary" :disabled="run.pending" data-testid="save-run">Save</button>
      </footer>
    </form>

    <ol v-else-if="run.planned.length" class="commands">
      <li v-for="(command, index) in run.planned" :key="`${index}-${command}`" class="command" data-testid="run-command">
        <span class="pane mono">{{ index + 1 }}</span>
        <code class="mono">
          <span class="prompt">$</span>
          {{ command }}
        </code>
        <span v-if="run.detected" class="tag" title="Found in package.json or a compose file">detected</span>
      </li>
    </ol>

    <p v-else class="muted">
      No command detected. Add one, like <code class="mono">pnpm dev</code> or <code class="mono">docker compose up</code>.
    </p>
  </DetailSection>
</template>

<style scoped>
.head-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.btn-run {
  height: 32px;
  padding: 0 12px;
  font-size: 13px;
}

.commands,
.fields {
  display: grid;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.command {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  height: 40px;
  padding: 0 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface-hover);
}

.command code {
  flex: 1 1 0;
  min-width: 0;
  overflow: hidden;
  font-size: 12.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pane {
  display: grid;
  flex: none;
  place-items: center;
  width: 20px;
  height: 20px;
  border-radius: 6px;
  background: var(--color-surface);
  color: var(--color-text-subtle);
  font-size: 11px;
}

.prompt {
  color: var(--color-accent);
  font-weight: 600;
}

.editor {
  display: grid;
  gap: 12px;
}

.hint {
  color: var(--color-text-muted);
  font-size: 13px;
}

.field {
  display: grid;
  gap: 4px;
}

.field-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.field-row .input {
  flex: 1 1 0;
  min-width: 0;
}

.suggestions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.suggestions-label {
  color: var(--color-text-subtle);
  font-size: 12px;
}

.suggestion {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 26px;
  padding: 0 10px;
  border: 1px dashed var(--color-border-strong);
  border-radius: 999px;
  background: transparent;
  color: var(--color-text-muted);
  font-size: 12px;
  cursor: pointer;
}

.suggestion:hover:not(:disabled) {
  border-style: solid;
  color: var(--color-text);
}

.suggestion:disabled {
  opacity: 0.4;
  cursor: default;
}

.editor-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.spacer {
  flex: 1 1 auto;
}

code.mono {
  font-size: 12.5px;
}
</style>
