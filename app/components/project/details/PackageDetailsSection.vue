<script setup lang="ts">
import { Package, TriangleAlert } from 'lucide-vue-next'
import { computed } from 'vue'
import type { PackageManifest } from '../../../../shared/types/details'
import type { NodeVersionHint } from '../../../../shared/types/node-version'
import { usePagination } from '../../../composables/ui/usePagination'
import { dependencySummary, NODE_SOURCE_LABELS, nodeVersionConflict, packageTitle } from '../../../utils/project/details/details'
import SkeletonFacts from '../../skeletons/SkeletonFacts.vue'
import PaginationBar from '../../ui/PaginationBar.vue'
import DetailSection from './DetailSection.vue'

const props = withDefaults(defineProps<{
  manifest: PackageManifest | null
  nodeVersions?: NodeVersionHint[]
  loading?: boolean
}>(), {
  nodeVersions: () => [],
  loading: false,
})

const conflict = computed(() => nodeVersionConflict(props.nodeVersions))
const { page, browsed, pages, visible, range } = usePagination(() => props.manifest?.scripts ?? [])
</script>

<template>
  <DetailSection title="Package" :icon="Package">
    <SkeletonFacts v-if="loading" :rows="4" />
    <template v-else>
      <dl v-if="manifest || nodeVersions.length" class="facts">
        <template v-if="manifest">
          <dt>Package</dt>
          <dd class="mono">{{ packageTitle(manifest) ?? 'Unnamed' }}</dd>
          <dt>Package manager</dt>
          <dd class="mono">{{ manifest.packageManager ?? 'Not pinned' }}</dd>
        </template>
        <dt>Node</dt>
        <dd>
          <div v-if="nodeVersions.length" class="node-versions">
            <span v-for="hint in nodeVersions" :key="hint.source" class="node-version" data-testid="node-version">
              <span class="mono">{{ hint.version }}</span>
              <span class="node-source">{{ NODE_SOURCE_LABELS[hint.source] }}</span>
            </span>
            <span v-if="conflict" class="node-conflict" role="status" data-testid="node-conflict">
              <TriangleAlert :size="13" />
              These files ask for different versions
            </span>
          </div>
          <span v-else class="muted">Any version</span>
        </dd>
        <template v-if="manifest">
          <dt>Dependencies</dt>
          <dd>{{ dependencySummary(manifest) }}</dd>
        </template>
      </dl>
      <template v-if="manifest">
        <table v-if="manifest.scripts.length" class="scripts" :class="{ 'cascade-restart': browsed }">
          <thead>
            <tr>
              <th class="mono-label">Script</th>
              <th class="mono-label">Command</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(script, index) in visible" :key="script.name" class="cascade" :style="{ '--row': index }" data-testid="script">
              <td class="mono name">{{ script.name }}</td>
              <td class="mono command" :title="script.command">{{ script.command }}</td>
            </tr>
          </tbody>
        </table>
        <p v-else class="muted">No scripts.</p>
        <PaginationBar v-model:page="page" :pages="pages" :range="range" label="Scripts" />
      </template>
      <p v-else class="muted">No package.json in this folder.</p>
    </template>
  </DetailSection>
</template>

<style scoped>
.scripts {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
  font-size: 12.5px;
}

th {
  padding: 0 10px 8px 0;
  font-weight: 400;
  text-align: left;
}

th:first-child {
  width: 34%;
}

td {
  padding: 7px 10px 7px 0;
  border-top: 1px solid var(--color-border);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.name {
  color: var(--color-text);
  font-weight: 500;
}

.command {
  color: var(--color-text-muted);
}

.node-versions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.node-version {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 24px;
  padding: 0 9px;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  font-size: 12.5px;
}

.node-source {
  color: var(--color-text-subtle);
  font-size: 11.5px;
}

.node-conflict {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--color-warning);
  font-size: 12.5px;
}
</style>
