<script setup lang="ts">
import { Archive, ArchiveRestore, ArrowLeft, Pencil, Pin, PinOff, SearchX, Trash2 } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import PageHeader from '../../components/layout/PageHeader.vue'
import ProjectDetailsView from '../../components/project/details/ProjectDetailsView.vue'
import ProjectDialogs from '../../components/project/dialogs/ProjectDialogs.vue'
import { useLauncher } from '../../composables/project/useLauncher'
import { useProjectDetails } from '../../composables/project/useProjectDetails'
import { useProjectEditor } from '../../composables/project/useProjectEditor'
import { useProjects } from '../../composables/project/useProjects'
import { ancestorsOf, findProject } from '../../utils/project/projects'

const route = useRoute()
const id = computed(() => String(route.params.id ?? ''))

const { projects, status } = useProjects()
const project = computed(() => findProject(projects.value, id.value))
const ancestors = computed(() => ancestorsOf(projects.value, id.value))
const { details, refresh } = useProjectDetails(id)

useHead(() => ({ title: `${project.value?.name ?? 'Project'} · Hangar` }))

const now = ref(new Date())
const { launch, run } = useLauncher()

const editor = useProjectEditor({
  onChange: () => {
    now.value = new Date()
    refresh()
  },
  onRemoved: () => navigateTo('/'),
})
</script>

<template>
  <div class="page">
    <PageHeader :title="project?.name ?? 'Project'">
      <template v-if="project">
        <button type="button" class="btn" :disabled="editor.pending" @click="editor.togglePin(project)">
          <PinOff v-if="project.pinned" :size="16" />
          <Pin v-else :size="16" />
          {{ project.pinned ? 'Unpin' : 'Pin' }}
        </button>
        <button type="button" class="btn" :disabled="editor.pending" data-testid="toggle-archive" @click="editor.toggleArchive(project)">
          <ArchiveRestore v-if="project.archivedAt" :size="16" />
          <Archive v-else :size="16" />
          {{ project.archivedAt ? 'Unarchive' : 'Archive' }}
        </button>
        <button type="button" class="btn" @click="editor.openEdit(project)">
          <Pencil :size="16" />
          Edit
        </button>
        <button type="button" class="btn danger" @click="editor.openDelete(project)">
          <Trash2 :size="16" />
          Delete
        </button>
      </template>
    </PageHeader>

    <div class="page-content">
      <p v-if="editor.error && !editor.formOpen && !editor.deleting" class="banner banner-danger" role="alert">{{ editor.error }}</p>

      <ProjectDetailsView
        v-if="project"
        :project="project"
        :ancestors="ancestors"
        :details="details ?? null"
        :now="now"
        @launch="(shortcut, target) => launch(target, shortcut)"
        @run-target="(target, name) => run(target, name)"
      />

      <section v-else-if="status !== 'pending'" class="card empty">
        <span class="empty-icon"><SearchX :size="22" /></span>
        <h2 class="empty-title">Project not found</h2>
        <p class="empty-text">It may have been removed from Hangar.</p>
        <NuxtLink to="/" class="btn">
          <ArrowLeft :size="16" />
          Back to projects
        </NuxtLink>
      </section>
    </div>

    <ProjectDialogs :editor="editor" />
  </div>
</template>

<style scoped>
.danger {
  color: var(--color-danger);
}

.danger:hover:not(:disabled) {
  border-color: var(--color-danger);
  background: var(--color-danger-soft);
}
</style>
