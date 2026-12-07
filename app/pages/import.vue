<script setup lang="ts">
import { CircleCheck, CircleDashed, FolderSearch, List, RefreshCw } from 'lucide-vue-next'
import { computed, ref, watch } from 'vue'
import type { ImportResult, ScanNode } from '../../shared/types/scan'
import PageHeader from '../components/PageHeader.vue'
import ScanTree from '../components/ScanTree.vue'
import SegmentedControl from '../components/SegmentedControl.vue'
import { errorMessage } from '../utils/projects'
import { defaultSelection, filterScanTree, selectedItems, summarizeScan, toggleSelection, type ScanFilter } from '../utils/scan'

useHead({ title: 'Import · Hangar' })

const { scan, status, error, refresh, importProjects } = useScan()

const selection = ref<Set<string>>(new Set())
const pending = ref(false)
const result = ref<ImportResult | null>(null)
const importError = ref<string | null>(null)

const nodes = computed(() => scan.value?.nodes ?? [])
const summary = computed(() => summarizeScan(nodes.value))
const items = computed(() => selectedItems(nodes.value, selection.value))
const scanning = computed(() => status.value === 'pending' || status.value === 'idle')

const filter = ref<ScanFilter>('pending')
const filterOptions = computed(() => [
  { value: 'pending' as const, label: `Not imported · ${summary.value.available}`, icon: CircleDashed },
  { value: 'all' as const, label: `All · ${summary.value.found}`, icon: List },
])
const visibleNodes = computed(() => filterScanTree(nodes.value, filter.value))

watch(nodes, (value) => {
  selection.value = defaultSelection(value)
}, { immediate: true })

function toggle(node: ScanNode, checked: boolean): void {
  selection.value = toggleSelection(selection.value, node, checked)
}

function selectAll(): void {
  selection.value = defaultSelection(nodes.value)
}

function selectNone(): void {
  selection.value = new Set()
}

async function rescan(): Promise<void> {
  result.value = null
  importError.value = null
  await refresh()
}

async function submit(): Promise<void> {
  pending.value = true
  importError.value = null
  try {
    result.value = await importProjects(items.value)
  }
  catch (failure) {
    importError.value = errorMessage(failure)
  }
  finally {
    pending.value = false
  }
}
</script>

<template>
  <div class="page">
    <PageHeader title="Import">
      <button type="button" class="btn" :disabled="scanning" @click="rescan">
        <RefreshCw :size="15" :class="{ spinning: scanning }" />
        Scan again
      </button>
    </PageHeader>

    <div class="page-content">
      <section class="page-intro">
        <div>
          <h2 class="page-intro-title">Scan your projects root</h2>
          <p class="page-intro-text">
            Folders with a <code>.git</code> or a <code>package.json</code> are proposed as projects. Folders holding several of them become groups.
            Detection is a heuristic: review the selection before importing.
          </p>
        </div>
      </section>

      <p v-if="result" class="banner banner-success" role="status">
        Imported {{ result.created }} project{{ result.created === 1 ? '' : 's' }}.
        <template v-if="result.skipped.length">{{ result.skipped.length }} skipped.</template>
      </p>
      <ul v-if="result?.skipped.length" class="skipped">
        <li v-for="skip in result.skipped" :key="skip.path" class="mono">{{ skip.path }}: {{ skip.reason }}</li>
      </ul>
      <p v-if="importError" class="banner banner-danger" role="alert">{{ importError }}</p>
      <p v-if="error" class="banner banner-danger" role="alert">{{ errorMessage(error) }}</p>
      <p v-if="scan?.truncated" class="banner banner-warning">
        The scan stopped early because the projects root is very large. Some folders may be missing.
      </p>

      <section class="card list">
        <header class="list-header">
          <div>
            <h3 class="list-title">Detected projects</h3>
            <p v-if="scan" class="list-subtitle">
              {{ summary.found }} found in <span class="mono">{{ scan.root }}</span>, {{ summary.existing }} already in Hangar.
            </p>
            <p v-else class="list-subtitle">Scanning…</p>
          </div>
          <div v-if="nodes.length" class="list-tools">
            <SegmentedControl v-model="filter" label="Show" :options="filterOptions" />
            <button v-if="summary.available" type="button" class="btn btn-small" @click="selectAll">Select all</button>
            <button v-if="summary.available" type="button" class="btn btn-small" @click="selectNone">Select none</button>
          </div>
        </header>

        <ScanTree v-if="visibleNodes.length" :nodes="visibleNodes" :root="scan?.root ?? ''" :selection="selection" @toggle="toggle" />

        <div v-else-if="nodes.length" class="empty">
          <span class="empty-icon"><CircleCheck :size="22" /></span>
          <p class="empty-text">Every detected project is already in Hangar.</p>
        </div>

        <div v-else-if="!scanning" class="empty">
          <span class="empty-icon"><FolderSearch :size="22" /></span>
          <p class="empty-text">No folder with a <code>.git</code> or a <code>package.json</code> was found.</p>
        </div>

        <footer v-if="summary.available" class="list-footer">
          <span class="selected">{{ items.length }} of {{ summary.available }} selected</span>
          <button type="button" class="btn btn-primary" :disabled="pending || !items.length" @click="submit">
            Import {{ items.length }} project{{ items.length === 1 ? '' : 's' }}
          </button>
        </footer>
      </section>
    </div>
  </div>
</template>

<style scoped>
code {
  padding: 1px 5px;
  border-radius: 5px;
  background: var(--color-surface-hover);
  font-family: var(--font-mono);
  font-size: 12.5px;
}

.skipped {
  display: grid;
  gap: 4px;
  margin: -12px 0 0;
  padding: 0 12px;
  color: var(--color-text-muted);
  list-style: none;
}

.list {
  padding: 22px 12px 0;
}

.list-tools {
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-small {
  height: 32px;
  padding: 0 12px;
  font-size: 13px;
}

.list-footer {
  position: sticky;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0 -12px;
  padding: 14px 24px;
  border-top: 1px solid var(--color-border);
  border-radius: 0 0 var(--radius-lg) var(--radius-lg);
  background: var(--color-surface-translucent);
  backdrop-filter: blur(6px);
}

.selected {
  color: var(--color-text-muted);
}

.spinning {
  animation: spin 0.9s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
