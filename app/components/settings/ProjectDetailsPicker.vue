<script setup lang="ts">
import { CalendarClock, FolderOpen, GitBranch, Layers, Tags } from 'lucide-vue-next'
import { useProjectPreferences } from '../../composables/settings/useProjectPreferences'
import type { ChoiceOption } from '../../types/ui/choices'
import type { ProjectDetail } from '../../utils/settings/projects'
import CheckCards from '../ui/CheckCards.vue'

const { details } = useProjectPreferences()

const options: ChoiceOption<ProjectDetail>[] = [
  { value: 'path', label: 'Folder', hint: 'Where the project lives on disk', icon: FolderOpen },
  { value: 'branch', label: 'Branch', hint: 'The git branch, on cards', icon: GitBranch },
  { value: 'stack', label: 'Stack', hint: 'Badges in the table, artwork on cards', icon: Layers },
  { value: 'tags', label: 'Tags', hint: 'Your labels, clickable to filter', icon: Tags },
  { value: 'opened', label: 'Last opened', hint: 'When you last opened it from Hangar', icon: CalendarClock },
]
</script>

<template>
  <CheckCards v-model="details" name="project-details" legend="Project details" :options="options">
    <template #preview="{ value, checked }">
      <span class="card-preview" :class="[`focus-${value}`, { off: !checked }]">
        <span class="card">
          <span class="title">
            <span class="name" />
            <span class="branch" />
            <span class="opened" />
          </span>
          <span class="path" />
          <span class="tags"><span /><span /></span>
          <span class="stack" />
        </span>
      </span>
    </template>
  </CheckCards>
</template>

<style scoped>
.card-preview {
  display: grid;
  height: 100%;
  padding: 12px 10px;
  background: var(--color-surface-muted);
}

.card {
  position: relative;
  display: grid;
  align-content: start;
  gap: 7px;
  padding: 10px;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  background: var(--color-surface);
}

.title {
  display: flex;
  align-items: center;
  gap: 5px;
}

.name {
  width: 30%;
  height: 5px;
  border-radius: 3px;
  background: var(--color-text);
  opacity: 0.75;
}

.branch,
.opened,
.path,
.tags span,
.stack {
  border-radius: 2px;
  background: var(--color-border-strong);
}

.branch {
  width: 14%;
  height: 3px;
}

.opened {
  width: 16%;
  height: 3px;
}

.path {
  width: 46%;
  height: 3px;
}

.tags {
  display: flex;
  gap: 4px;
}

.tags span {
  width: 18%;
  height: 7px;
  border-radius: 4px;
}

.stack {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 26%;
  border-radius: 0;
  background: linear-gradient(135deg, transparent 30%, var(--color-border) 30% 50%, transparent 50% 70%, var(--color-border) 70%);
}

.focus-branch .branch,
.focus-opened .opened,
.focus-path .path,
.focus-tags .tags span {
  background: var(--color-accent);
  box-shadow: 0 0 0 3px var(--color-accent-soft);
}

.focus-stack .stack {
  background: linear-gradient(135deg, transparent 30%, var(--color-accent-border) 30% 50%, transparent 50% 70%, var(--color-accent-border) 70%);
}

.off.focus-branch .branch,
.off.focus-opened .opened,
.off.focus-path .path,
.off.focus-tags .tags span,
.off.focus-stack .stack {
  visibility: hidden;
}
</style>
