<script setup lang="ts">
import { Download, Upload } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import type { ConfigImportResult } from '../../../shared/types/config'
import { useConfigTransfer } from '../../composables/settings/useConfigTransfer'
import { counted } from '../../utils/ui/format'

const transfer = useConfigTransfer()
const input = ref<HTMLInputElement | null>(null)

function summary(result: ConfigImportResult, added: string, updated: string): string {
  const parts = [
    `${counted(result.created, 'project', 'projects')} ${added}`,
    `${counted(result.updated, 'project', 'projects')} ${updated}`,
  ]
  return `${parts.join(', ')}.`
}

const previewText = computed(() => transfer.preview.value && summary(transfer.preview.value, 'to add', 'to update'))
const resultText = computed(() => transfer.result.value && `Imported: ${summary(transfer.result.value, 'added', 'updated')}`)
const skipped = computed(() => (transfer.preview.value ?? transfer.result.value)?.skipped ?? [])

async function onFile(event: Event): Promise<void> {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  target.value = ''
  if (file) {
    await transfer.choose(file)
  }
}
</script>

<template>
  <div class="transfer">
    <div class="actions">
      <a href="/api/config/export" download class="btn" data-testid="export-config">
        <Download :size="16" />
        Export config
      </a>
      <button type="button" class="btn" :disabled="transfer.pending.value" data-testid="import-config" @click="input?.click()">
        <Upload :size="16" />
        Import config…
      </button>
      <input ref="input" type="file" accept="application/json,.json" class="sr-only" tabindex="-1" aria-hidden="true" data-testid="config-file" @change="onFile">
    </div>

    <p v-if="transfer.error.value" class="banner banner-danger" role="alert">{{ transfer.error.value }}</p>
    <p v-if="resultText" class="banner banner-success" role="status" data-testid="import-result">{{ resultText }}</p>

    <section v-if="transfer.preview.value" class="preview" data-testid="import-preview">
      <p class="preview-title">
        <span class="mono">{{ transfer.fileName.value }}</span>
      </p>
      <p class="preview-text">{{ previewText }} Settings will be replaced. No project is removed.</p>
      <div class="preview-actions">
        <button type="button" class="btn btn-primary" :disabled="transfer.pending.value" data-testid="apply-import" @click="transfer.apply">Import</button>
        <button type="button" class="btn" :disabled="transfer.pending.value" @click="transfer.cancel">Cancel</button>
      </div>
    </section>

    <div v-if="skipped.length" class="skipped" data-testid="import-skipped">
      <p class="muted">{{ counted(skipped.length, 'project is', 'projects are') }} skipped:</p>
      <ul class="skipped-list">
        <li v-for="item in skipped" :key="item.path">
          <span class="mono">{{ item.path }}</span>
          <span class="muted">{{ item.reason }}</span>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.transfer {
  display: grid;
  gap: 16px;
}

.actions,
.preview-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.preview {
  display: grid;
  gap: 10px;
  padding: 16px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface-muted);
}

.preview-title,
.preview-text {
  margin: 0;
}

.preview-text {
  color: var(--color-text-muted);
}

.skipped {
  display: grid;
  gap: 8px;
}

.skipped-list {
  display: grid;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.skipped-list li {
  display: grid;
  gap: 2px;
  font-size: 13px;
}
</style>
