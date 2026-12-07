<script setup lang="ts">
import { Package } from 'lucide-vue-next'
import type { PackageManifest } from '../../shared/types/details'
import { dependencySummary, packageTitle } from '../utils/details'
import DetailSection from './DetailSection.vue'
import SkeletonFacts from './SkeletonFacts.vue'

withDefaults(defineProps<{
  manifest: PackageManifest | null
  loading?: boolean
}>(), {
  loading: false,
})
</script>

<template>
  <DetailSection title="Package" :icon="Package">
    <SkeletonFacts v-if="loading" :rows="4" />
    <template v-else-if="manifest">
      <dl class="facts">
        <dt>Package</dt>
        <dd class="mono">{{ packageTitle(manifest) ?? 'Unnamed' }}</dd>
        <dt>Package manager</dt>
        <dd class="mono">{{ manifest.packageManager ?? 'Not pinned' }}</dd>
        <dt>Node</dt>
        <dd class="mono">{{ manifest.node ?? 'Any version' }}</dd>
        <dt>Dependencies</dt>
        <dd>{{ dependencySummary(manifest) }}</dd>
      </dl>
      <table v-if="manifest.scripts.length" class="scripts">
        <thead>
          <tr>
            <th class="mono-label">Script</th>
            <th class="mono-label">Command</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="script in manifest.scripts" :key="script.name" data-testid="script">
            <td class="mono name">{{ script.name }}</td>
            <td class="mono command" :title="script.command">{{ script.command }}</td>
          </tr>
        </tbody>
      </table>
      <p v-else class="muted">No scripts.</p>
    </template>
    <p v-else class="muted">No package.json in this folder.</p>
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
</style>
