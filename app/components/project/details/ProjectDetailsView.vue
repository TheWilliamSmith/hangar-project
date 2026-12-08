<script setup lang="ts">
import { Check, FileText, Folder, FolderTree, Info, Layers, Minus, Pin } from 'lucide-vue-next'
import { computed } from 'vue'
import { PROJECT_FILES, type ProjectDetails } from '../../../../shared/types/details'
import type { Project, ProjectNode } from '../../../../shared/types/project'
import type { Shortcut } from '../../../../shared/types/settings'
import type { LaunchShortcut } from '../../../types/project/shortcuts'
import { FILE_LABELS } from '../../../utils/project/details/details'
import { displayPath, EMPTY_INSIGHT, projectPagePath, relativePath } from '../../../utils/project/projects'
import { primaryStack } from '../../../utils/project/stacks'
import { formatDateTime, formatRelativeTime } from '../../../utils/ui/format'
import SkeletonFacts from '../../skeletons/SkeletonFacts.vue'
import ArchivedBadge from '../ArchivedBadge.vue'
import ProjectFolderBadge from '../ProjectFolderBadge.vue'
import ProjectShortcuts from '../ProjectShortcuts.vue'
import StackBadges from '../StackBadges.vue'
import TagChip from '../TagChip.vue'
import TechArt from '../TechArt.vue'
import DetailSection from './DetailSection.vue'
import GitDetailsSection from './GitDetailsSection.vue'
import PackageDetailsSection from './PackageDetailsSection.vue'
import ProjectMakefileSection from './ProjectMakefileSection.vue'
import ProjectNotesSection from './ProjectNotesSection.vue'
import ProjectResumeSection from './ProjectResumeSection.vue'
import ProjectRunSection from './ProjectRunSection.vue'
import ProjectLinksSection from './links/ProjectLinksSection.vue'
import ProjectReadmeSection from './readme/ProjectReadmeSection.vue'

const HERO_SHORTCUTS: Shortcut[] = ['vscode', 'warp-tab', 'warp-window', 'run', 'remote', 'links']

const props = defineProps<{
  project: ProjectNode
  ancestors: ProjectNode[]
  details: ProjectDetails | null
  now: Date
}>()

const emit = defineEmits<{
  'launch': [shortcut: LaunchShortcut, project: Project]
  'run-target': [project: Project, target: string]
}>()

const insight = computed(() => props.details?.insight ?? EMPTY_INSIGHT)
const primary = computed(() => primaryStack(insight.value.stacks))
const description = computed(() => props.details?.manifest?.description ?? null)
const loading = computed(() => props.details === null)
const files = computed(() => new Set(props.details?.files ?? []))
const parent = computed(() => props.ancestors.at(-1) ?? null)
const children = computed(() => props.project.children.map((child) => {
  const path = relativePath(child.path, props.project.path)
  return { child, path: path === child.name ? null : path }
}))
</script>

<template>
  <div class="details">
    <nav class="crumbs" aria-label="Breadcrumb">
      <NuxtLink to="/" class="crumb">Projects</NuxtLink>
      <template v-for="ancestor in ancestors" :key="ancestor.id">
        <span class="crumb-sep">/</span>
        <NuxtLink :to="projectPagePath(ancestor.id)" class="crumb">{{ ancestor.name }}</NuxtLink>
      </template>
      <span class="crumb-sep">/</span>
      <span class="crumb current" aria-current="page">{{ project.name }}</span>
    </nav>

    <section class="card hero pop" :class="{ pinned: project.pinned }">
      <div class="hero-body">
        <div class="hero-title">
          <h2 class="hero-name">{{ project.name }}</h2>
          <Pin v-if="project.pinned" :size="14" class="pin" aria-label="Pinned" />
          <ArchivedBadge v-if="project.archivedAt" :archived-at="project.archivedAt" />
        </div>
        <p v-if="description" class="hero-description">{{ description }}</p>
        <p class="hero-folder">
          <ProjectFolderBadge :project-id="project.id" />
          <span class="hero-path mono" :title="project.path">{{ displayPath(project.path) }}</span>
        </p>
        <div class="hero-actions">
          <ProjectShortcuts
            :project="project"
            :shortcuts="HERO_SHORTCUTS"
            :remote="insight.remote"
            variant="card"
            @action="(shortcut, target) => emit('launch', shortcut, target)"
          />
        </div>
      </div>
      <div class="hero-art">
        <TechArt :stack="primary" />
      </div>
    </section>

    <p v-if="details && !details.available" class="banner banner-warning" role="status">
      Hangar cannot read this folder. It may have been moved or deleted, or it is no longer inside the projects root.
    </p>

    <div class="grid">
      <ProjectResumeSection
        v-if="details?.available !== false"
        :project="project"
        :branch="insight.branch"
        :git="details?.git ?? null"
        :now="now"
        class="wide rise"
        @open="emit('launch', 'vscode', project)"
      />

      <ProjectNotesSection :project="project" :now="now" class="wide rise" />

      <DetailSection title="Overview" :icon="Info" class="rise" style="--i: 1">
        <dl class="facts">
          <dt>Folder</dt>
          <dd class="mono" :title="project.path">{{ project.path }}</dd>
          <dt>Group</dt>
          <dd>
            <NuxtLink v-if="parent" :to="projectPagePath(parent.id)" class="link">{{ parent.name }}</NuxtLink>
            <span v-else class="muted">None</span>
          </dd>
          <dt>Tags</dt>
          <dd>
            <div v-if="project.tags.length" class="chips">
              <TagChip v-for="tag in project.tags" :key="tag" :tag="tag" />
            </div>
            <span v-else class="muted">No tags</span>
          </dd>
          <dt>Last opened</dt>
          <dd>
            <template v-if="project.lastOpenedAt">
              {{ formatRelativeTime(project.lastOpenedAt, now) }}
              <span class="when">{{ formatDateTime(project.lastOpenedAt) }}</span>
            </template>
            <span v-else class="muted">Never</span>
          </dd>
          <dt>Added</dt>
          <dd>{{ formatDateTime(project.createdAt) }}</dd>
          <dt>Updated</dt>
          <dd>{{ formatDateTime(project.updatedAt) }}</dd>
        </dl>
      </DetailSection>

      <GitDetailsSection :git="details?.git ?? null" :insight="insight" :now="now" :loading="loading" class="rise" style="--i: 2" />

      <DetailSection title="Stack" :icon="Layers" class="rise" style="--i: 3">
        <div v-if="loading" class="badge-skeletons" aria-hidden="true" data-testid="skeleton">
          <span v-for="width in [58, 72, 64]" :key="width" class="skeleton" :style="{ width: `${width}px` }" />
        </div>
        <StackBadges v-else-if="insight.stacks.length" :stacks="insight.stacks" :max="insight.stacks.length" />
        <p v-else class="muted">No stack detected.</p>
      </DetailSection>

      <DetailSection title="Project files" :icon="FileText" class="rise" style="--i: 4">
        <SkeletonFacts v-if="loading" :rows="3" />
        <ul v-else class="files">
          <li v-for="file in PROJECT_FILES" :key="file" class="file" :class="{ present: files.has(file) }" data-testid="project-file">
            <Check v-if="files.has(file)" :size="14" aria-label="Present" />
            <Minus v-else :size="14" aria-label="Missing" />
            {{ FILE_LABELS[file] }}
          </li>
        </ul>
      </DetailSection>

      <ProjectReadmeSection v-if="details?.readme" :readme="details.readme" class="wide rise" style="--i: 5" />

      <div class="column">
        <ProjectRunSection
          :project="project"
          :suggestions="details?.runSuggestions ?? []"
          :loading="loading"
          class="rise"
          style="--i: 5"
          @run="emit('launch', 'run', project)"
        />

        <PackageDetailsSection :manifest="details?.manifest ?? null" :node-versions="details?.nodeVersions ?? []" :loading="loading" class="rise" style="--i: 6" />
      </div>

      <div class="column">
        <ProjectMakefileSection
          v-if="details?.makefile"
          :project="project"
          :makefile="details.makefile"
          :suggestions="details.runSuggestions"
          class="rise"
          style="--i: 6"
          @run="target => emit('run-target', project, target)"
        />

        <ProjectLinksSection :project="project" :detected="details?.detectedLinks ?? []" class="rise" style="--i: 7" />
      </div>

      <DetailSection v-if="project.children.length" title="Sub-projects" :icon="FolderTree" class="wide rise" style="--i: 9">
        <ul class="children">
          <li v-for="{ child, path } in children" :key="child.id">
            <NuxtLink :to="projectPagePath(child.id)" class="child" data-testid="sub-project">
              <FolderTree v-if="child.children.length" :size="15" />
              <Folder v-else :size="15" />
              <span class="child-name">{{ child.name }}</span>
              <span v-if="path" class="child-path mono">{{ path }}</span>
              <Pin v-if="child.pinned" :size="12" class="pin" aria-label="Pinned" />
            </NuxtLink>
          </li>
        </ul>
      </DetailSection>
    </div>
  </div>
</template>

<style scoped>
.details {
  display: grid;
  gap: 20px;
}

.crumbs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 13px;
}

.crumb {
  color: var(--color-text-muted);
  text-decoration: none;
}

a.crumb:hover {
  color: var(--color-text);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.crumb.current {
  color: var(--color-text);
  font-weight: 500;
}

.crumb-sep {
  color: var(--color-text-subtle);
}

.hero {
  position: relative;
  overflow: hidden;
}

.hero.pinned {
  border-color: var(--color-accent-border);
}

.hero-body {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 8px;
  max-width: calc(100% - 220px);
  padding: 24px 26px;
}

.hero-title {
  display: flex;
  align-items: center;
  gap: 10px;
}

.hero-name {
  font-size: 22px;
  font-weight: 650;
  letter-spacing: -0.015em;
}

.hero-description {
  color: var(--color-text-muted);
}

.hero-folder {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.hero-path {
  min-width: 0;
  overflow: hidden;
  color: var(--color-text-subtle);
  font-size: 12.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hero-actions {
  margin-top: 8px;
}

.hero-art {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 380px;
}

.pin {
  flex: none;
  color: var(--color-accent);
}

.banner {
  margin: 0;
}

.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
  align-items: start;
}

.wide {
  grid-column: 1 / -1;
}

.column {
  display: grid;
  gap: 20px;
  min-width: 0;
}

.link {
  color: var(--color-text);
}

.link:hover {
  color: var(--color-accent);
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.when {
  margin-left: 6px;
  color: var(--color-text-subtle);
  font-size: 12.5px;
}

.badge-skeletons {
  display: flex;
  gap: 6px;
}

.badge-skeletons .skeleton {
  height: 22px;
  border-radius: 999px;
}

.files {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px 16px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 13.5px;
}

.file {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--color-text-subtle);
}

.file.present {
  color: var(--color-text);
}

.file.present svg {
  color: var(--color-success);
}

.children {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.child {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 40px;
  padding: 0 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  color: var(--color-text-muted);
  text-decoration: none;
}

.child:hover {
  border-color: var(--color-border-strong);
  background: var(--color-surface-hover);
}

.child svg {
  flex: none;
}

.child-name {
  overflow: hidden;
  color: var(--color-text);
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.child-path {
  flex: 1 1 0;
  min-width: 0;
  overflow: hidden;
  color: var(--color-text-subtle);
  font-size: 11.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (width <= 1000px) {
  .grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .hero-body {
    max-width: none;
  }

  .hero-art {
    opacity: 0.35;
  }
}
</style>
