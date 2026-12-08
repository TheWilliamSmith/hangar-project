<script setup lang="ts">
import { Check, ChevronRight, Hammer, Play, Plus } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import type { ProjectMakefile } from '../../../../shared/types/makefile'
import type { Project } from '../../../../shared/types/project'
import { MAX_RUN_COMMANDS } from '../../../../shared/types/run'
import { plannedRunCommands } from '../../../../shared/utils/run'
import { useProjects } from '../../../composables/project/useProjects'
import { usePagination } from '../../../composables/ui/usePagination'
import { makeCommand, withRunCommand } from '../../../utils/project/details/run'
import { errorMessage } from '../../../utils/ui/errors'
import { counted } from '../../../utils/ui/format'
import PaginationBar from '../../ui/PaginationBar.vue'
import DetailSection from './DetailSection.vue'

const props = defineProps<{
  project: Project
  makefile: ProjectMakefile
  suggestions: string[]
}>()

const emit = defineEmits<{
  run: [target: string]
}>()

const { update } = useProjects()
const pending = ref(false)
const error = ref<string | null>(null)

const { page, browsed, pages, offset, visible, range } = usePagination(() => props.makefile.targets)

const planned = computed(() => plannedRunCommands(props.project.runCommands, props.suggestions))
const full = computed(() => planned.value.length >= MAX_RUN_COMMANDS)

function isPlanned(target: string): boolean {
  return planned.value.includes(makeCommand(target))
}

async function addToRun(target: string): Promise<void> {
  pending.value = true
  error.value = null
  try {
    await update(props.project.id, { runCommands: withRunCommand(planned.value, makeCommand(target)) })
  }
  catch (failure) {
    error.value = errorMessage(failure)
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <DetailSection title="Makefile" :icon="Hammer">
    <template #actions>
      <span class="summary">
        <span class="mono">{{ makefile.file }}</span>
        <span class="tag">{{ counted(makefile.targets.length, 'target', 'targets') }}</span>
      </span>
    </template>

    <p v-if="error" class="field-error" role="alert">{{ error }}</p>

    <ul v-if="makefile.targets.length" class="targets" :class="{ 'cascade-restart': browsed }">
      <li
        v-for="(target, index) in visible"
        :key="target.name"
        class="target cascade"
        :style="{ '--row': index }"
        data-testid="make-target"
      >
        <details class="target-body">
          <summary class="target-head">
            <ChevronRight :size="14" class="chevron" />
            <code class="target-name mono">{{ target.name }}</code>
            <span v-if="offset + index === 0" class="tag" title="Runs when make is called without a target">default</span>
            <span v-if="target.description" class="target-description">{{ target.description }}</span>
          </summary>
          <pre v-if="target.recipe.length" class="recipe mono" data-testid="make-recipe">{{ target.recipe.join('\n') }}</pre>
          <p v-else class="recipe-empty">No recipe: only runs its prerequisites.</p>
        </details>
        <div class="target-actions">
          <button
            type="button"
            class="icon-btn"
            :aria-label="isPlanned(target.name) ? `make ${target.name} is in the run commands` : `Add make ${target.name} to the run commands`"
            :title="isPlanned(target.name) ? 'In the run commands' : full ? 'The run already has 4 panes' : 'Add to the run commands'"
            :disabled="isPlanned(target.name) || full || pending"
            data-testid="add-make-target"
            @click="addToRun(target.name)"
          >
            <Check v-if="isPlanned(target.name)" :size="14" />
            <Plus v-else :size="14" />
          </button>
          <button
            type="button"
            class="icon-btn run"
            :aria-label="`Run make ${target.name} in Warp`"
            title="Run in Warp"
            data-testid="run-make-target"
            @click="emit('run', target.name)"
          >
            <Play :size="14" />
          </button>
        </div>
      </li>
    </ul>

    <p v-else class="muted">No target found in {{ makefile.file }}.</p>
    <PaginationBar v-model:page="page" :pages="pages" :range="range" label="Makefile targets" />
    <p v-if="makefile.truncated" class="muted">Only the first {{ makefile.targets.length }} targets are shown.</p>
  </DetailSection>
</template>

<style scoped>
.summary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--color-text-subtle);
  font-size: 12px;
}

.targets {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
  gap: 8px;
  align-items: start;
  margin: 0;
  padding: 0;
  list-style: none;
}

.target {
  display: flex;
  align-items: flex-start;
  min-width: 0;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  transition: border-color var(--duration-fast) ease, box-shadow var(--duration-base) ease;
}

.target:hover {
  border-color: var(--color-border-strong);
  box-shadow: var(--shadow-card);
}

.target-body {
  flex: 1 1 0;
  min-width: 0;
}

.target-head {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  height: 42px;
  padding: 0 12px;
  color: var(--color-text-muted);
  list-style: none;
  cursor: pointer;
}

.target-head::-webkit-details-marker {
  display: none;
}

.target-head:hover {
  background: var(--color-surface-hover);
}

.chevron {
  flex: none;
  color: var(--color-text-subtle);
  transition: rotate var(--duration-fast) var(--ease-out);
}

details[open] .chevron {
  rotate: 90deg;
}

.target-name {
  flex: none;
  color: var(--color-text);
  font-size: 13px;
  font-weight: 600;
}

.target-description {
  flex: 1 1 0;
  min-width: 0;
  overflow: hidden;
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.recipe {
  margin: 0 12px 12px;
  padding: 10px 12px;
  overflow-x: auto;
  border-radius: var(--radius-sm);
  background: var(--color-surface-hover);
  color: var(--color-text-muted);
  font-size: 12px;
  line-height: 1.6;
  white-space: pre;
}

.recipe-empty {
  margin: 0 12px 12px;
  color: var(--color-text-subtle);
  font-size: 12.5px;
}

.target-actions {
  display: flex;
  flex: none;
  align-items: center;
  height: 42px;
  padding: 0 4px;
  border-left: 1px solid var(--color-border);
}

.target-actions .icon-btn {
  width: 28px;
  height: 28px;
}

.icon-btn:disabled {
  opacity: 0.45;
  cursor: default;
}

.icon-btn.run:hover {
  color: var(--color-accent);
}
</style>
