<script setup lang="ts">
import { FolderPlus, LayoutGrid, Plus, Rows3, Search } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import type { CreateProjectInput } from '../../shared/schemas/project'
import type { Shortcut } from '../../shared/types/settings'
import type { Project } from '../../shared/types/project'
import ConfirmDialog from '../components/ConfirmDialog.vue'
import PageHeader from '../components/PageHeader.vue'
import ProjectCardView from '../components/ProjectCardView.vue'
import ProjectFormDialog from '../components/ProjectFormDialog.vue'
import ProjectTable from '../components/ProjectTable.vue'
import SegmentedControl from '../components/SegmentedControl.vue'
import StatCard from '../components/StatCard.vue'
import TreeControls from '../components/TreeControls.vue'
import type { ProjectAction } from '../utils/project-menu'
import { isShortcut } from '../utils/shortcuts'
import { stackLabels } from '../utils/stacks'
import {
  computeProjectStats,
  descendantIds,
  errorMessage,
  filterProjectTree,
  findProject,
  groupIds,
  groupOptions,
} from '../utils/projects'

type ProjectView = 'table' | 'cards'

useHead({ title: 'Projects · Hangar' })

const { projects, create, update, remove } = useProjects()
const { health } = useHealth()

const now = ref(new Date())
const stats = computed(() => computeProjectStats(projects.value, now.value))
const healthy = computed(() => health.value?.status === 'ok')

const view = useCookie<ProjectView>('hangar-view', { default: () => 'table', sameSite: 'lax' })
const viewOptions = [
  { value: 'table' as const, label: 'Table', icon: Rows3 },
  { value: 'cards' as const, label: 'Cards', icon: LayoutGrid },
]

const { insights, insightOf } = useInsights()
const query = ref('')
const visibleProjects = computed(() =>
  filterProjectTree(projects.value, query.value, project => stackLabels(insightOf(project.id).stacks)),
)

const { launch } = useLauncher()
const { collapsed, toggle: toggleGroup, collapseAll, expandAll } = useCollapsedGroups()
const searching = computed(() => query.value.trim().length > 0)
const visibleCollapsed = computed(() => (searching.value ? new Set<string>() : collapsed.value))
const allGroupIds = computed(() => groupIds(projects.value))
const canCollapse = computed(() => !searching.value && allGroupIds.value.some(id => !collapsed.value.has(id)))
const canExpand = computed(() => !searching.value && allGroupIds.value.some(id => collapsed.value.has(id)))

const formOpen = ref(false)
const editing = ref<Project | null>(null)
const deleting = ref<Project | null>(null)
const pending = ref(false)
const actionError = ref<string | null>(null)

const groups = computed(() => groupOptions(projects.value, editing.value?.id ?? null))

const deleteMessage = computed(() => {
  const target = deleting.value ? findProject(projects.value, deleting.value.id) : null
  const children = target ? descendantIds(target).length : 0
  const suffix = children > 0 ? ` Its ${children} sub-project${children > 1 ? 's' : ''} will be removed too.` : ''
  return `"${deleting.value?.name}" will be removed from Hangar. The folder on disk is not touched.${suffix}`
})

function openCreate(): void {
  editing.value = null
  actionError.value = null
  formOpen.value = true
}

function openEdit(project: Project): void {
  editing.value = project
  actionError.value = null
  formOpen.value = true
}

function openDelete(project: Project): void {
  deleting.value = project
  actionError.value = null
}

async function run(action: () => Promise<void>, onSuccess: () => void): Promise<void> {
  pending.value = true
  actionError.value = null
  try {
    await action()
    now.value = new Date()
    onSuccess()
  }
  catch (error) {
    actionError.value = errorMessage(error)
  }
  finally {
    pending.value = false
  }
}

function submitForm(input: CreateProjectInput): Promise<void> {
  const target = editing.value
  return run(
    () => (target ? update(target.id, input) : create(input)),
    () => {
      formOpen.value = false
    },
  )
}

function togglePin(project: Project): Promise<void> {
  return run(
    () => update(project.id, { pinned: !project.pinned }),
    () => {},
  )
}

const actions: Record<Exclude<ProjectAction, Shortcut>, (project: Project) => unknown> = {
  'toggle-pin': togglePin,
  'edit': openEdit,
  'remove': openDelete,
}

function onAction(action: ProjectAction, project: Project): void {
  if (isShortcut(action)) {
    launch(project, action)
    return
  }
  actions[action](project)
}

function confirmDelete(): Promise<void> {
  const target = deleting.value
  if (!target) {
    return Promise.resolve()
  }
  return run(
    () => remove(target.id),
    () => {
      deleting.value = null
    },
  )
}
</script>

<template>
  <div class="page">
    <PageHeader title="Projects">
      <SegmentedControl v-model="view" label="View" :options="viewOptions" />
      <button type="button" class="btn btn-primary" @click="openCreate">
        <Plus :size="16" />
        New project
      </button>
    </PageHeader>

    <div class="page-content">
      <section v-if="view === 'table'" class="page-intro">
        <div>
          <h2 class="page-intro-title">Your workspace</h2>
          <p class="page-intro-text">
            {{ stats.projects }} project{{ stats.projects === 1 ? '' : 's' }} registered, {{ stats.groups }} group{{ stats.groups === 1 ? '' : 's' }}.
          </p>
        </div>
        <span v-if="health" class="pill" :class="healthy ? 'pill-success' : 'pill-danger'">
          {{ healthy ? 'All systems healthy' : 'Check projects root' }}
        </span>
      </section>

      <section v-if="view === 'table'" class="stats">
        <StatCard label="Projects" :value="stats.projects" hint="Registered in Hangar" accent="var(--color-accent)" />
        <StatCard label="Groups" :value="stats.groups" hint="Folders with sub-projects" accent="#7c5cff" />
        <StatCard label="Pinned" :value="stats.pinned" hint="Always on top" accent="#2f7df6" />
        <StatCard label="Opened this week" :value="stats.openedThisWeek" hint="Last 7 days" accent="#14b8a6" />
      </section>

      <section class="card list">
        <header class="list-header">
          <div>
            <h3 class="list-title">All projects</h3>
            <p class="list-subtitle">Pinned first, then alphabetical. Groups list their sub-projects.</p>
          </div>
          <div class="list-tools">
            <TreeControls
              :can-expand="canExpand"
              :can-collapse="canCollapse"
              @expand-all="expandAll"
              @collapse-all="collapseAll(allGroupIds)"
            />
            <label class="search">
              <Search :size="15" />
              <input v-model="query" type="search" name="search" placeholder="Search name, tag or stack" autocomplete="off">
            </label>
          </div>
        </header>

        <p v-if="actionError && !formOpen && !deleting" class="banner banner-danger list-error" role="alert">{{ actionError }}</p>

        <template v-if="projects.length">
          <p v-if="!visibleProjects.length" class="no-match">No project matches "{{ query }}".</p>
          <ProjectTable
            v-else-if="view === 'table'"
            :projects="visibleProjects"
            :insights="insights ?? {}"
            :collapsed="visibleCollapsed"
            :now="now"
            @action="onAction"
            @toggle-group="toggleGroup"
          />
          <ProjectCardView
            v-else
            :projects="visibleProjects"
            :insights="insights ?? {}"
            :collapsed="visibleCollapsed"
            :now="now"
            @action="onAction"
            @toggle-group="toggleGroup"
          />
        </template>

        <div v-else class="empty">
          <span class="empty-icon"><FolderPlus :size="22" /></span>
          <h4 class="empty-title">No projects yet</h4>
          <p class="empty-text">Add a folder from your projects root to open it in one click.</p>
          <button type="button" class="btn btn-primary" @click="openCreate">
            <Plus :size="16" />
            Add your first project
          </button>
        </div>
      </section>
    </div>

    <ProjectFormDialog
      :open="formOpen"
      :project="editing"
      :groups="groups"
      :pending="pending"
      :error="actionError"
      @close="formOpen = false"
      @submit="submitForm"
    />

    <ConfirmDialog
      :open="deleting !== null"
      title="Delete project"
      :message="deleteMessage"
      confirm-label="Delete"
      :pending="pending"
      :error="actionError"
      @close="deleting = null"
      @confirm="confirmDelete"
    />
  </div>
</template>

<style scoped>
.stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.list {
  padding: 22px 12px 8px;
}

.list-tools {
  display: flex;
  align-items: center;
  gap: 10px;
}

.search {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 260px;
  height: 36px;
  padding: 0 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  color: var(--color-text-subtle);
}

.search:focus-within {
  border-color: var(--color-accent);
  box-shadow: 0 0 0 3px var(--color-accent-soft);
}

.search input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--color-text);
}

.no-match {
  padding: 32px 12px 40px;
  color: var(--color-text-muted);
  text-align: center;
}

.list-error {
  margin: 0 12px 14px;
}

@media (width <= 1100px) {
  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
