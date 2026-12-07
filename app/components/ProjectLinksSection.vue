<script setup lang="ts">
import { ArrowDown, ArrowUp, ExternalLink, Link, Pencil, Plus, Trash2 } from 'lucide-vue-next'
import { toRef } from 'vue'
import { MAX_LINKS } from '../../shared/types/links'
import type { Project } from '../../shared/types/project'
import { LinkIconView } from '../utils/link-icons'
import ConfirmDialog from './ConfirmDialog.vue'
import DetailSection from './DetailSection.vue'
import LinkFormDialog from './LinkFormDialog.vue'

const props = defineProps<{
  project: Project
}>()

const links = useProjectLinks(toRef(props, 'project'))
</script>

<template>
  <DetailSection title="Links" :icon="Link">
    <template #actions>
      <button
        type="button"
        class="icon-btn"
        aria-label="Add link"
        title="Add link"
        data-testid="add-link"
        :disabled="project.links.length >= MAX_LINKS"
        @click="links.openAdd"
      >
        <Plus :size="16" />
      </button>
    </template>

    <p v-if="links.error && !links.formOpen && !links.deleting" class="field-error" role="alert">{{ links.error }}</p>

    <ul v-if="project.links.length" class="links">
      <li v-for="(link, index) in project.links" :key="`${index}-${link.url}`" class="link-row" data-testid="project-link">
        <a :href="link.url" target="_blank" rel="noopener noreferrer" class="link-open">
          <LinkIconView :icon="link.icon" :size="16" />
          <span class="link-name">{{ link.label }}</span>
          <span class="link-url mono">{{ link.url }}</span>
          <ExternalLink :size="13" class="link-out" />
        </a>
        <div class="link-actions">
          <button
            type="button"
            class="icon-btn"
            :aria-label="`Move ${link.label} up`"
            title="Move up"
            :disabled="index === 0 || links.pending"
            @click="links.move(index, -1)"
          >
            <ArrowUp :size="14" />
          </button>
          <button
            type="button"
            class="icon-btn"
            :aria-label="`Move ${link.label} down`"
            title="Move down"
            :disabled="index === project.links.length - 1 || links.pending"
            @click="links.move(index, 1)"
          >
            <ArrowDown :size="14" />
          </button>
          <button type="button" class="icon-btn" :aria-label="`Edit ${link.label}`" title="Edit" @click="links.openEdit(index)">
            <Pencil :size="14" />
          </button>
          <button type="button" class="icon-btn danger" :aria-label="`Delete ${link.label}`" title="Delete" @click="links.openDelete(index)">
            <Trash2 :size="14" />
          </button>
        </div>
      </li>
    </ul>

    <div v-else class="empty-links">
      <p class="muted">No links yet: local server, staging, production, Linear, Figma, dashboards…</p>
      <button type="button" class="btn" @click="links.openAdd">
        <Plus :size="16" />
        Add link
      </button>
    </div>

    <LinkFormDialog
      :open="links.formOpen"
      :link="links.editing"
      :pending="links.pending"
      :error="links.error"
      @close="links.closeForm"
      @submit="links.submit"
    />

    <ConfirmDialog
      :open="links.deleting !== null"
      title="Delete link"
      :message="`“${links.deleting?.label}” will be removed from ${project.name}.`"
      confirm-label="Delete"
      :pending="links.pending"
      :error="links.error"
      @close="links.closeDelete"
      @confirm="links.confirmDelete"
    />
  </DetailSection>
</template>

<style scoped>
.links {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.link-row {
  display: flex;
  align-items: center;
  min-width: 0;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
}

.link-row:hover {
  border-color: var(--color-border-strong);
}

.link-open {
  display: flex;
  flex: 1 1 0;
  align-items: center;
  gap: 10px;
  min-width: 0;
  height: 42px;
  padding: 0 12px;
  color: var(--color-text-muted);
  text-decoration: none;
}

.link-open:hover {
  background: var(--color-surface-hover);
}

.link-open svg,
.link-open :deep(svg) {
  flex: none;
}

.link-name {
  flex: none;
  max-width: 45%;
  overflow: hidden;
  color: var(--color-text);
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.link-url {
  flex: 1 1 0;
  min-width: 0;
  overflow: hidden;
  color: var(--color-text-subtle);
  font-size: 11.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.link-out {
  color: var(--color-text-subtle);
}

.link-actions {
  display: flex;
  flex: none;
  gap: 0;
  padding: 0 4px;
  border-left: 1px solid var(--color-border);
}

.link-actions .icon-btn {
  width: 26px;
  height: 26px;
}

.icon-btn:disabled {
  opacity: 0.35;
  cursor: default;
}

.icon-btn.danger:hover:not(:disabled) {
  color: var(--color-danger);
}

.empty-links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
</style>
