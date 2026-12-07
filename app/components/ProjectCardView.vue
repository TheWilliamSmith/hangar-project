<script setup lang="ts">
import { computed } from 'vue'
import type { ProjectInsights } from '../../shared/types/insight'
import type { Project, ProjectNode } from '../../shared/types/project'
import type { ProjectAction } from '../utils/project-menu'
import { cardBlocks } from '../utils/projects'
import GroupToggle from './GroupToggle.vue'
import ProjectCardList from './ProjectCardList.vue'

const props = defineProps<{
  projects: ProjectNode[]
  insights: ProjectInsights
  collapsed: Set<string>
  now: Date
}>()

const emit = defineEmits<{
  'action': [action: ProjectAction, project: Project]
  'toggle-group': [id: string]
}>()

const blocks = computed(() => cardBlocks(props.projects))

function isOpen(group: ProjectNode | null): boolean {
  return !group || !props.collapsed.has(group.id)
}

function toggle(group: ProjectNode | null): void {
  if (group) {
    emit('toggle-group', group.id)
  }
}

function forward(action: ProjectAction, project: Project): void {
  emit('action', action, project)
}
</script>

<template>
  <div class="cards">
    <section v-for="block in blocks" :key="block.group?.id ?? 'standalone'" class="block" data-testid="card-block">
      <header class="block-head" :class="{ toggleable: block.group }" @click="toggle(block.group)">
        <GroupToggle v-if="block.group" :name="block.group.name" :expanded="isOpen(block.group)" @toggle="toggle(block.group)" />
        <h3 class="block-title">{{ block.group?.name ?? 'Projects' }}</h3>
        <span class="count mono">{{ block.total }}</span>
      </header>

      <div v-if="isOpen(block.group)" class="block-body">
        <ProjectCardList v-if="block.projects.length" :projects="block.projects" :insights="insights" :now="now" @action="forward" />

        <section v-for="section in block.sections" :key="section.group.id" class="section" data-testid="card-section">
          <header class="section-head toggleable" @click="toggle(section.group)">
            <GroupToggle :name="section.group.name" :expanded="isOpen(section.group)" @toggle="toggle(section.group)" />
            <h4 class="section-title">
              <template v-for="(segment, index) in section.trail" :key="index">
                <span v-if="index" class="separator">/</span>
                <span :class="index === section.trail.length - 1 ? 'current' : 'parent'">{{ segment }}</span>
              </template>
            </h4>
            <span class="count mono">{{ section.projects.length }}</span>
          </header>
          <ProjectCardList v-if="isOpen(section.group)" :projects="section.projects" :insights="insights" :now="now" @action="forward" />
        </section>
      </div>
    </section>
  </div>
</template>

<style scoped>
.cards {
  display: grid;
  gap: 14px;
  padding: 0 12px 16px;
}

.block {
  display: grid;
  gap: 12px;
}

.block + .block {
  padding-top: 14px;
  border-top: 1px solid var(--color-border);
}

.block-head,
.section-head {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  user-select: none;
}

.toggleable {
  cursor: pointer;
}

.block-title {
  margin: 0;
  overflow: hidden;
  font-size: 15px;
  font-weight: 650;
  letter-spacing: -0.01em;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.block-body {
  display: grid;
  gap: 18px;
  padding-left: 30px;
}

.section {
  display: grid;
  gap: 10px;
}

.section-title {
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin: 0;
  overflow: hidden;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
}

.parent,
.separator {
  color: var(--color-text-subtle);
}

.current {
  overflow: hidden;
  color: var(--color-text);
  font-weight: 600;
  text-overflow: ellipsis;
}

.count {
  flex: none;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--color-surface-hover);
  color: var(--color-text-muted);
  font-size: 11px;
}
</style>
