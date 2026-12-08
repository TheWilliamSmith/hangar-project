<script setup lang="ts">
import { ArrowDown, ArrowUp, Eye, EyeOff, GitBranch } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import type { RemoteRepository } from '../../../../shared/types/insight'
import type { Project } from '../../../../shared/types/project'
import type { Shortcut } from '../../../../shared/types/settings'
import { useDateFormat } from '../../../composables/settings/useDateFormat'
import { useWorkspacePreferences } from '../../../composables/settings/useWorkspacePreferences'
import type { LaunchShortcut } from '../../../types/project/shortcuts'
import type { ChangesEntry } from '../../../types/workspace/changes'
import { displayPath, projectPagePath } from '../../../utils/project/projects'
import { fileLimit } from '../../../utils/settings/workspace'
import { formatDateTime, counted } from '../../../utils/ui/format'
import { FILE_STATUS_META, statusCounts } from '../../../utils/workspace/changes'
import ProjectShortcuts from '../../project/ProjectShortcuts.vue'

const props = defineProps<{
  entry: ChangesEntry
  shortcuts: Shortcut[]
  remote: RemoteRepository | null
  now: Date
}>()

const emit = defineEmits<{
  'launch': [shortcut: LaunchShortcut, project: Project]
  'toggle-hidden': [project: Project]
}>()

const { changesFiles } = useWorkspacePreferences()
const when = useDateFormat()
const preview = computed(() => fileLimit(changesFiles.value))
const expanded = ref(false)
const project = computed(() => props.entry.project)
const changes = computed(() => props.entry.changes)
const files = computed(() => (expanded.value ? changes.value.files : changes.value.files.slice(0, preview.value)))
const counts = computed(() => statusCounts(changes.value.files))
const truncated = computed(() => changes.value.fileCount - changes.value.files.length)
</script>

<template>
  <article class="card changes" :class="{ hidden: project.hideChanges }" data-testid="changes-card">
    <header class="head">
      <div class="identity">
        <div class="title">
          <NuxtLink :to="projectPagePath(project.id)" class="name">{{ project.name }}</NuxtLink>
          <span v-if="changes.branch" class="tag branch"><GitBranch :size="11" />{{ changes.branch }}</span>
          <span v-if="changes.unpushedCount" class="pill-sm ahead" :title="changes.upstream ? `Ahead of ${changes.upstream}` : 'No upstream branch'">
            <ArrowUp :size="12" />{{ changes.unpushedCount }}
          </span>
          <span v-if="changes.behind" class="pill-sm behind" :title="`Behind ${changes.upstream}`">
            <ArrowDown :size="12" />{{ changes.behind }}
          </span>
          <span v-if="project.hideChanges" class="pill-sm muted-pill">Hidden</span>
        </div>
        <p class="path mono" :title="project.path">{{ displayPath(project.path) }}</p>
      </div>
      <div class="actions">
        <ProjectShortcuts
          :project="project"
          :shortcuts="shortcuts"
          :remote="remote"
          variant="icon"
          @action="(shortcut, target) => emit('launch', shortcut, target)"
        />
        <button
          type="button"
          class="icon-btn"
          :aria-label="project.hideChanges ? `Show ${project.name} in Changes` : `Hide ${project.name} from Changes`"
          :title="project.hideChanges ? 'Show in Changes' : 'Hide from Changes'"
          data-testid="toggle-hidden"
          @click="emit('toggle-hidden', project)"
        >
          <Eye v-if="project.hideChanges" :size="15" />
          <EyeOff v-else :size="15" />
        </button>
      </div>
    </header>

    <section v-if="changes.fileCount" class="block">
      <h3 class="block-title">
        {{ counted(changes.fileCount, 'uncommitted file', 'uncommitted files') }}
        <span class="counts">
          <span v-for="item in counts" :key="item.status" class="count" :class="item.status">{{ FILE_STATUS_META[item.status].letter }} {{ item.count }}</span>
        </span>
      </h3>
      <ul class="files">
        <li v-for="file in files" :key="file.path" class="file" data-testid="changed-file">
          <span class="status mono" :class="file.status" :title="FILE_STATUS_META[file.status].label">{{ FILE_STATUS_META[file.status].letter }}</span>
          <span class="file-path mono" :title="file.path">{{ file.path }}</span>
          <span v-if="file.staged" class="staged">staged</span>
        </li>
      </ul>
      <button v-if="changes.files.length > preview" type="button" class="more" @click="expanded = !expanded">
        {{ expanded ? 'Show less' : `Show all ${changes.files.length}` }}
      </button>
      <p v-if="truncated > 0 && expanded" class="note">{{ counted(truncated, 'more file is', 'more files are') }} not listed.</p>
    </section>

    <section v-if="changes.unpushedCount" class="block">
      <h3 class="block-title">
        {{ counted(changes.unpushedCount, 'unpushed commit', 'unpushed commits') }}
        <span v-if="!changes.upstream" class="note">branch not pushed yet</span>
      </h3>
      <ul class="commits">
        <li v-for="commit in changes.unpushed" :key="commit.oid" class="commit" data-testid="unpushed-commit">
          <span class="oid mono">{{ commit.oid }}</span>
          <span class="message">{{ commit.message }}</span>
          <span class="when" :title="formatDateTime(commit.date)">{{ when(commit.date, now) }}</span>
        </li>
      </ul>
    </section>
  </article>
</template>

<style scoped>
.changes {
  display: grid;
  gap: 16px;
  padding: 18px 20px;
  box-shadow: none;
}

.changes.hidden {
  border-style: dashed;
  background: var(--color-surface-muted);
}

.head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.identity {
  display: grid;
  gap: 4px;
  min-width: 0;
}

.title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.name {
  color: var(--color-text);
  font-size: 15.5px;
  font-weight: 650;
  text-decoration: none;
}

.name:hover {
  color: var(--color-accent);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.branch {
  gap: 4px;
}

.pill-sm {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  height: 22px;
  padding: 0 8px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
}

.ahead {
  background: var(--color-accent-soft);
  color: var(--color-accent-strong);
}

.behind {
  background: var(--color-surface-hover);
  color: var(--color-text-muted);
}

.muted-pill {
  background: var(--color-surface-hover);
  color: var(--color-text-subtle);
  font-weight: 500;
}

.path {
  overflow: hidden;
  color: var(--color-text-subtle);
  font-size: 12px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.actions {
  display: flex;
  flex: none;
  align-items: center;
  gap: 2px;
}

.block {
  display: grid;
  gap: 8px;
}

.block-title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  color: var(--color-text-muted);
  font-size: 12.5px;
  font-weight: 600;
}

.counts {
  display: inline-flex;
  gap: 8px;
  font-family: var(--font-mono);
  font-size: 11.5px;
  font-weight: 500;
}

.files,
.commits {
  display: grid;
  margin: 0;
  padding: 0;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  list-style: none;
}

.file,
.commit {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  padding: 7px 12px;
  font-size: 12.5px;
}

.file + .file,
.commit + .commit {
  border-top: 1px solid var(--color-border);
}

.status {
  flex: none;
  width: 14px;
  font-weight: 700;
  text-align: center;
}

.added,
.untracked {
  color: var(--color-success);
}

.modified {
  color: var(--color-accent);
}

.deleted {
  color: var(--color-danger);
}

.file-path {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.staged {
  flex: none;
  margin-left: auto;
  color: var(--color-text-subtle);
  font-size: 11px;
}

.oid {
  flex: none;
  color: var(--color-accent-strong);
}

.message {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.when {
  flex: none;
  margin-left: auto;
  color: var(--color-text-subtle);
  font-size: 12px;
}

.more {
  justify-self: start;
  padding: 0;
  border: 0;
  background: none;
  color: var(--color-text-muted);
  font-size: 12.5px;
  cursor: pointer;
}

.more:hover {
  color: var(--color-text);
  text-decoration: underline;
}

.note {
  color: var(--color-text-subtle);
  font-size: 12px;
  font-weight: 400;
}
</style>
