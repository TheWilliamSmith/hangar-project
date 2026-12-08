<script setup lang="ts">
import { Pin } from 'lucide-vue-next'
import { computed } from 'vue'
import type { ProjectInsight } from '../../../../shared/types/insight'
import type { Project } from '../../../../shared/types/project'
import type { Shortcut } from '../../../../shared/types/settings'
import { useListSelection } from '../../../composables/project/useListSelection'
import { useAppearancePreferences } from '../../../composables/settings/useAppearancePreferences'
import { useProjectPreferences } from '../../../composables/settings/useProjectPreferences'
import type { ProjectAction } from '../../../types/project/menu'
import { displayPath, projectMeta } from '../../../utils/project/projects'
import { shortcutAriaLabel } from '../../../utils/project/shortcuts'
import { primaryStack } from '../../../utils/project/stacks'
import ArchivedBadge from '../ArchivedBadge.vue'
import ProjectActionMenu from '../ProjectActionMenu.vue'
import ProjectFolderBadge from '../ProjectFolderBadge.vue'
import ProjectShortcuts from '../ProjectShortcuts.vue'
import TagChip from '../TagChip.vue'
import TechArt from '../TechArt.vue'

const props = defineProps<{
  project: Project
  insight: ProjectInsight
  shortcuts: Shortcut[]
  now: Date
}>()

const emit = defineEmits<{
  action: [action: ProjectAction, project: Project]
}>()

const { isSelected } = useListSelection()
const { details, nameAction } = useProjectPreferences()
const { dates } = useAppearancePreferences()

const shown = computed(() => new Set(details.value))
const meta = computed(() => projectMeta(props.project, {
  branch: shown.value.has('branch') ? props.insight.branch : null,
  opened: shown.value.has('opened'),
  now: props.now,
  dates: dates.value,
}))
const path = computed(() => displayPath(props.project.path))
const primary = computed(() => primaryStack(props.insight.stacks))
</script>

<template>
  <article
    class="project-card"
    :class="{ pinned: project.pinned, archived: project.archivedAt, selected: isSelected(project.id), plain: !shown.has('stack') }"
    :data-project-id="project.id"
    data-testid="project-card"
  >
    <div class="body">
      <div class="title">
        <h3 class="name">
          <button type="button" class="name-open" :title="shortcutAriaLabel(nameAction, project.name, insight.remote)" @click="emit('action', nameAction, project)">
            {{ project.name }}
          </button>
        </h3>
        <Pin v-if="project.pinned" :size="13" class="pin" aria-label="Pinned" />
        <ArchivedBadge v-if="project.archivedAt" :archived-at="project.archivedAt" />
        <span v-if="meta" class="meta mono" data-testid="card-meta">{{ meta }}</span>
      </div>
      <p v-if="shown.has('path')" class="folder" data-testid="card-path">
        <ProjectFolderBadge :project-id="project.id" compact />
        <span class="path mono" :title="project.path">{{ path }}</span>
      </p>
      <div v-if="shown.has('tags') && project.tags.length" class="tags" data-testid="card-tags">
        <TagChip v-for="tag in project.tags" :key="tag" :tag="tag" />
      </div>
      <div class="actions">
        <ProjectShortcuts
          :project="project"
          :shortcuts="shortcuts"
          :remote="insight.remote"
          variant="card"
          @action="(shortcut, target) => emit('action', shortcut, target)"
        />
        <ProjectActionMenu
          :project="project"
          :remote="insight.remote"
          align="start"
          @action="(action, target) => emit('action', action, target)"
        />
      </div>
    </div>
    <div v-if="shown.has('stack')" class="art" data-testid="card-art">
      <TechArt :stack="primary" />
    </div>
  </article>
</template>

<style scoped>
.project-card {
  position: relative;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  transition: border-color var(--duration-fast) ease, box-shadow var(--duration-base) ease, translate var(--duration-base) var(--ease-out);
}

.project-card:hover {
  border-color: var(--color-border-strong);
  box-shadow: 0 8px 24px light-dark(rgb(16 16 20 / 8%), rgb(0 0 0 / 45%));
  translate: 0 -2px;
}

.project-card:has([role="menu"]) {
  z-index: 3;
}

.project-card.pinned {
  border-color: var(--color-accent-border);
}

.project-card.selected {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.project-card.archived {
  border-style: dashed;
}

.body {
  position: relative;
  z-index: 1;
  display: grid;
  align-content: start;
  gap: var(--density-card-gap);
  max-width: calc(100% - 200px);
  padding: var(--density-card-padding);
}

.title {
  display: flex;
  align-items: baseline;
  gap: 10px;
  min-width: 0;
}

.name {
  margin: 0;
  overflow: hidden;
  font-size: 16px;
  font-weight: 650;
  letter-spacing: -0.01em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.name-open {
  max-width: 100%;
  overflow: hidden;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  letter-spacing: inherit;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
}

.name-open:hover {
  color: var(--color-accent);
}

.plain .body {
  max-width: none;
}

.pin {
  flex: none;
  align-self: center;
  color: var(--color-accent);
}

.meta {
  flex: none;
  color: var(--color-text-subtle);
  font-size: 11.5px;
}

.folder {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  margin: -2px 0 0;
}

.path {
  min-width: 0;
  overflow: hidden;
  color: var(--color-text-muted);
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.actions {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 4px;
}

.art {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 360px;
  overflow: hidden;
  border-radius: 0 var(--radius-md) var(--radius-md) 0;
}

@media (width <= 900px) {
  .art {
    opacity: 0.4;
  }

  .body {
    max-width: none;
  }
}
</style>
