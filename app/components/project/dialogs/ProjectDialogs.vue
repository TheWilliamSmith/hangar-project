<script setup lang="ts">
import type { ProjectEditor } from '../../../composables/project/useProjectEditor'
import ConfirmDialog from '../../ui/ConfirmDialog.vue'
import ProjectFormDialog from './ProjectFormDialog.vue'

defineProps<{
  editor: ProjectEditor
}>()
</script>

<template>
  <ProjectFormDialog
    :open="editor.formOpen"
    :project="editor.editing"
    :groups="editor.groups"
    :tags="editor.tags"
    :pending="editor.pending"
    :error="editor.error"
    @close="editor.closeForm"
    @submit="editor.submitForm"
  />

  <ConfirmDialog
    :open="editor.deleting !== null"
    title="Delete project"
    :message="editor.deleteMessage"
    confirm-label="Delete"
    :pending="editor.pending"
    :error="editor.error"
    @close="editor.closeDelete"
    @confirm="editor.confirmDelete"
  />
</template>
