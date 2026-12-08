<script setup lang="ts">
import { computed } from 'vue'
import type { ProjectInsights } from '../../../../shared/types/insight'
import type { Project } from '../../../../shared/types/project'
import { useListSelection } from '../../../composables/project/useListSelection'
import type { ProjectAction } from '../../../types/project/menu'
import type { CardGroup } from '../../../types/project/projects'
import GroupToggle from '../../ui/GroupToggle.vue'
import ProjectCardList from './ProjectCardList.vue'

const props = defineProps<{
  entry: CardGroup
  insights: ProjectInsights
  collapsed: Set<string>
  now: Date
  level: number
}>()

const emit = defineEmits<{
  'action': [action: ProjectAction, project: Project]
  'toggle-group': [id: string]
}>()

const { isSelected } = useListSelection()

const open = computed(() => !props.entry.group || !props.collapsed.has(props.entry.group.id))

function toggle(): void {
  if (props.entry.group) {
    emit('toggle-group', props.entry.group.id)
  }
}

function forward(action: ProjectAction, project: Project): void {
  emit('action', action, project)
}
</script>

<template>
  <section class="card-group" :class="level === 0 ? 'root' : 'nested'" data-testid="card-group">
    <header
      class="group-head"
      :class="{ toggleable: entry.group, selected: entry.group && isSelected(entry.group.id) }"
      :data-project-id="entry.group?.id"
      @click="toggle"
    >
      <GroupToggle v-if="entry.group" :name="entry.group.name" :expanded="open" @toggle="toggle" />
      <h3 class="group-title">{{ entry.group?.name ?? 'Projects' }}</h3>
      <span class="count mono">{{ entry.total }}</span>
    </header>

    <div v-if="open" class="group-body pop" :class="{ indented: entry.group }">
      <ProjectCardGroup
        v-for="child in entry.children"
        :key="child.group?.id"
        :entry="child"
        :insights="insights"
        :collapsed="collapsed"
        :now="now"
        :level="level + 1"
        @action="forward"
        @toggle-group="id => emit('toggle-group', id)"
      />
      <ProjectCardList v-if="entry.projects.length" :projects="entry.projects" :insights="insights" :now="now" @action="forward" />
    </div>
  </section>
</template>

<style scoped>
.card-group {
  display: grid;
  gap: 12px;
}

.group-head {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  user-select: none;
}

.group-head.selected {
  border-radius: var(--radius-sm);
  outline: 2px solid var(--color-accent);
  outline-offset: 4px;
}

.toggleable {
  cursor: pointer;
}

.group-title {
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.root > .group-head .group-title {
  font-size: 15px;
  font-weight: 650;
  letter-spacing: -0.01em;
}

.nested > .group-head .group-title {
  font-size: 13.5px;
  font-weight: 600;
}

.count {
  flex: none;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--color-surface-hover);
  color: var(--color-text-muted);
  font-size: 11px;
}

.group-body {
  display: grid;
  gap: 18px;
}

.group-body.indented {
  padding-left: 30px;
}
</style>
