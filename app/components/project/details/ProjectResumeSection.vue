<script setup lang="ts">
import { CircleCheck, History, ListTodo, StickyNote } from 'lucide-vue-next'
import { computed } from 'vue'
import type { GitDetails } from '../../../../shared/types/details'
import type { Project } from '../../../../shared/types/project'
import { useDateFormat } from '../../../composables/settings/useDateFormat'
import { useChanges } from '../../../composables/workspace/useChanges'
import { changesOf, nextTask, noteExcerpt, syncSummary } from '../../../utils/project/details/resume'
import { SHORTCUT_META } from '../../../utils/project/shortcuts'
import { counted, formatDateTime } from '../../../utils/ui/format'
import { FILE_STATUS_META } from '../../../utils/workspace/changes'
import ShortcutIcon from '../ShortcutIcon.vue'
import DetailSection from './DetailSection.vue'

const FILE_PREVIEW = 4

const props = defineProps<{
  project: Project
  branch: string | null
  git: GitDetails | null
  now: Date
}>()

const emit = defineEmits<{
  open: []
}>()

const when = useDateFormat()
const { changes: allChanges, status } = useChanges()

const changes = computed(() => changesOf(allChanges.value, props.project.id))
const files = computed(() => changes.value?.files.slice(0, FILE_PREVIEW) ?? [])
const hiddenFiles = computed(() => (changes.value?.fileCount ?? 0) - files.value.length)
const sync = computed(() => syncSummary(changes.value))
const lastCommit = computed(() => props.git?.lastActivity ?? null)
const task = computed(() => nextTask(props.project.notes))
const note = computed(() => (task.value ? null : noteExcerpt(props.project.notes)))
</script>

<template>
  <DetailSection title="Pick up where you left off" :icon="History" data-testid="resume">
    <template #actions>
      <button type="button" class="btn btn-primary" data-testid="resume-open" @click="emit('open')">
        <ShortcutIcon shortcut="vscode" :size="15" />
        {{ SHORTCUT_META.vscode.title }}
      </button>
    </template>

    <div class="resume">
      <dl class="facts">
        <dt>Branch</dt>
        <dd>
          <span class="mono">{{ changes?.branch ?? branch ?? 'Unknown' }}</span>
          <span v-if="sync" class="sync" data-testid="resume-sync">{{ sync }}</span>
        </dd>
        <dt>Last commit</dt>
        <dd>
          <template v-if="lastCommit">
            <span class="message">{{ lastCommit.message }}</span>
            <span class="when" :title="formatDateTime(lastCommit.date)">{{ when(lastCommit.date, now) }}</span>
          </template>
          <span v-else class="muted">None</span>
        </dd>
        <dt>Last opened</dt>
        <dd>
          <span v-if="project.lastOpenedAt" :title="formatDateTime(project.lastOpenedAt)">{{ when(project.lastOpenedAt, now) }}</span>
          <span v-else class="muted">Never from Hangar</span>
        </dd>
      </dl>

      <div class="work">
        <template v-if="changes?.fileCount">
          <h3 class="work-title">{{ counted(changes.fileCount, 'uncommitted file', 'uncommitted files') }}</h3>
          <ul class="files">
            <li v-for="file in files" :key="file.path" class="file" data-testid="resume-file">
              <span class="status mono" :class="file.status" :title="FILE_STATUS_META[file.status].label">{{ FILE_STATUS_META[file.status].letter }}</span>
              <span class="file-path mono" :title="file.path">{{ file.path }}</span>
            </li>
          </ul>
          <p v-if="hiddenFiles > 0" class="more">and {{ hiddenFiles }} more</p>
        </template>
        <p v-else-if="changes" class="clean">
          <CircleCheck :size="15" />
          Working tree clean
        </p>
        <p v-else class="muted">{{ status === 'pending' ? 'Reading the working tree…' : 'No git repository here.' }}</p>
      </div>
    </div>

    <p v-if="task" class="next" data-testid="resume-task">
      <ListTodo :size="15" />
      <span><strong>Next:</strong> {{ task }}</span>
    </p>
    <p v-else-if="note" class="next" data-testid="resume-note">
      <StickyNote :size="15" />
      <span>{{ note }}</span>
    </p>
  </DetailSection>
</template>

<style scoped src="../../workspace/changes/file-status.css"></style>

<style scoped>
.resume {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  align-items: start;
  gap: 24px;
}

.sync {
  margin-left: 8px;
  color: var(--color-accent);
  font-size: 12px;
}

.message {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.when {
  color: var(--color-text-subtle);
  font-size: 12px;
}

.work {
  display: grid;
  align-content: start;
  gap: 8px;
  min-width: 0;
}

.work-title {
  margin: 0;
  color: var(--color-text-muted);
  font-size: 12.5px;
  font-weight: 500;
}

.files {
  margin: 0;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  list-style: none;
}

.file {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  padding: 6px 12px;
  font-size: 12.5px;
}

.file + .file {
  border-top: 1px solid var(--color-border);
}

.more {
  margin: 0;
  color: var(--color-text-subtle);
  font-size: 12px;
}

.clean {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  color: var(--color-success);
}

.next {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin: 0;
  padding: 10px 14px;
  border-radius: var(--radius-md);
  background: var(--color-accent-soft);
  color: var(--color-text);
}

.next svg {
  flex: none;
  margin-top: 2px;
  color: var(--color-accent);
}

@media (max-width: 720px) {
  .resume {
    grid-template-columns: 1fr;
  }
}
</style>
