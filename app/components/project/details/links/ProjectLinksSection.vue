<script setup lang="ts">
import { ArrowDown, ArrowUp, ExternalLink, Link, Pencil, Plus, Trash2 } from 'lucide-vue-next'
import { computed, toRef } from 'vue'
import { comparableUrl } from '../../../../../shared/schemas/links'
import { MAX_LINKS, type ProjectLink } from '../../../../../shared/types/links'
import type { Project } from '../../../../../shared/types/project'
import { useProjectLinks } from '../../../../composables/project/useProjectLinks'
import { LinkIconView } from '../../../../utils/project/details/link-icons'
import { linkKeys } from '../../../../utils/project/details/links'
import ConfirmDialog from '../../../ui/ConfirmDialog.vue'
import DetailSection from '../DetailSection.vue'
import LinkFormDialog from './LinkFormDialog.vue'

const props = defineProps<{
  project: Project
  detected: ProjectLink[]
}>()

const links = useProjectLinks(toRef(props, 'project'))
const keys = computed(() => linkKeys(props.project.links))
const full = computed(() => props.project.links.length >= MAX_LINKS)
const suggested = computed(() => {
  const saved = new Set(props.project.links.map(link => comparableUrl(link.url)))
  return props.detected.filter(link => !saved.has(comparableUrl(link.url)))
})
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
        :disabled="full"
        @click="links.openAdd"
      >
        <Plus :size="16" />
      </button>
    </template>

    <p v-if="links.error && !links.formOpen && !links.deleting" class="field-error" role="alert">{{ links.error }}</p>

    <TransitionGroup v-if="project.links.length || suggested.length" tag="ul" name="list" class="links">
      <li v-for="(link, index) in project.links" :key="`saved-${keys[index]}`" class="link-row" data-testid="project-link">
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
      <li v-for="link in suggested" :key="`detected-${link.url}`" class="link-row detected" data-testid="detected-link">
        <a :href="link.url" target="_blank" rel="noopener noreferrer" class="link-open">
          <LinkIconView :icon="link.icon" :size="16" />
          <span class="link-name">{{ link.label }}</span>
          <span class="link-url mono">{{ link.url }}</span>
          <ExternalLink :size="13" class="link-out" />
        </a>
        <div class="link-actions">
          <span class="tag" title="Found in the git remote or package.json">detected</span>
          <button
            type="button"
            class="icon-btn"
            :aria-label="`Save ${link.label} to the project links`"
            title="Save to project links, to reorder it and show it in shortcuts"
            :disabled="full || links.pending"
            @click="links.keep(link)"
          >
            <Plus :size="14" />
          </button>
        </div>
      </li>
    </TransitionGroup>

    <p v-else class="muted">No links yet: local server, staging, production, Linear, Figma, dashboards…</p>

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

.link-row {
  transition: border-color var(--duration-fast) ease, box-shadow var(--duration-base) ease;
}

.link-row:hover {
  border-color: var(--color-border-strong);
  box-shadow: var(--shadow-card);
}

.link-open:hover .link-out {
  translate: 2px -2px;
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
  transition: translate var(--duration-fast) var(--ease-out);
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

.detected {
  border-style: dashed;
}

.detected .link-actions {
  align-items: center;
  gap: 6px;
  padding-left: 8px;
}
</style>
