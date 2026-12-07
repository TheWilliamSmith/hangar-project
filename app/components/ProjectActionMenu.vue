<script setup lang="ts">
import { computed } from 'vue'
import type { RemoteRepository } from '../../shared/types/insight'
import type { Project } from '../../shared/types/project'
import { openExternal } from '../utils/external'
import { isProjectAction, linkOfMenuKey, projectMenuItems, type ProjectAction } from '../utils/project-menu'
import ActionMenu from './ActionMenu.vue'

const props = withDefaults(defineProps<{
  project: Project
  remote?: RemoteRepository | null
  align?: 'start' | 'end'
}>(), {
  remote: null,
  align: 'end',
})

const emit = defineEmits<{
  action: [action: ProjectAction, project: Project]
}>()

const items = computed(() => projectMenuItems(props.project, props.remote))

function onSelect(key: string): void {
  const link = linkOfMenuKey(props.project, key)
  if (link) {
    openExternal(link.url)
    return
  }
  if (isProjectAction(key)) {
    emit('action', key, props.project)
  }
}
</script>

<template>
  <ActionMenu :label="`Actions for ${project.name}`" :items="items" :align="align" @select="onSelect" />
</template>
