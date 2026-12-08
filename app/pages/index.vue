<script setup lang="ts">
import { FolderPlus, Keyboard, LayoutGrid, Plus, Rows3, Search } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import type { Project } from '../../shared/types/project'
import type { Shortcut } from '../../shared/types/settings'
import StatCard from '../components/charts/StatCard.vue'
import PageHeader from '../components/layout/PageHeader.vue'
import ProjectDialogs from '../components/project/dialogs/ProjectDialogs.vue'
import ListKeyboardHelp from '../components/project/list/ListKeyboardHelp.vue'
import ProjectCardView from '../components/project/list/ProjectCardView.vue'
import ProjectTable from '../components/project/list/ProjectTable.vue'
import TagFilter from '../components/project/list/TagFilter.vue'
import SkeletonProjects from '../components/skeletons/SkeletonProjects.vue'
import SegmentedControl from '../components/ui/SegmentedControl.vue'
import ToggleSwitch from '../components/ui/ToggleSwitch.vue'
import TreeControls from '../components/ui/TreeControls.vue'
import { useHealth } from '../composables/project/useHealth'
import { useInsights } from '../composables/project/useInsights'
import { useLauncher } from '../composables/project/useLauncher'
import { useListKeyboard } from '../composables/project/useListKeyboard'
import { useProjectEditor } from '../composables/project/useProjectEditor'
import { useProjects } from '../composables/project/useProjects'
import { useTagFilter } from '../composables/project/useTagFilter'
import { useProjectPreferences } from '../composables/settings/useProjectPreferences'
import { useCollapsedGroups } from '../composables/ui/useCollapsedGroups'
import type { PageCommand } from '../types/project/list-keys'
import type { ProjectAction } from '../types/project/menu'
import { healthSummary } from '../utils/project/health'
import { archivedCount, cardGroups, cardOrder, computeProjectStats, filterProjectTree, groupIds, sortProjectTree } from '../utils/project/projects'
import { isShortcut } from '../utils/project/shortcuts'
import { stackLabels } from '../utils/project/stacks'
import { filterByTags, tagCounts } from '../utils/project/tags'
import { SORT_LABELS } from '../utils/settings/projects'
import { isPending } from '../utils/ui/fetch'
import { flattenTree } from '../utils/ui/tree'

useHead({ title: 'Projects · Hangar' })

const { projects, activeProjects, status } = useProjects()
const { health } = useHealth()

const now = ref(new Date())
const stats = computed(() => computeProjectStats(activeProjects.value, now.value))
const healthState = computed(() => healthSummary(health.value))

const { view, sort } = useProjectPreferences()
const viewOptions = [
  { value: 'table' as const, label: 'Table', icon: Rows3 },
  { value: 'cards' as const, label: 'Cards', icon: LayoutGrid },
]

const { insights, insightOf, loading: insightsLoading } = useInsights()
const query = ref('')
const search = ref<HTMLInputElement | null>(null)
const showArchived = ref(false)
const archived = computed(() => archivedCount(projects.value))
const includeArchived = computed(() => showArchived.value && archived.value > 0)
const listed = computed(() => sortProjectTree(includeArchived.value ? projects.value : activeProjects.value, sort.value))
const tagFilter = useTagFilter()
const tags = computed(() => tagCounts(listed.value, tagFilter.selected.value))
const visibleProjects = computed(() =>
  filterProjectTree(filterByTags(listed.value, tagFilter.selected.value), query.value, project => stackLabels(insightOf(project.id).stacks)),
)

const noMatch = computed(() => {
  if (!searching.value) {
    return 'Every project is archived.'
  }
  const tagged = tagFilter.selected.value.map(tag => `#${tag}`).join(' ')
  const searched = query.value.trim() ? `"${query.value.trim()}"` : ''
  return `No project matches ${[searched, tagged].filter(Boolean).join(' with ')}.`
})

const { launch } = useLauncher()
const { collapsed, toggle: toggleGroup, collapseAll, expandAll } = useCollapsedGroups('hangar-collapsed')
const searching = computed(() => query.value.trim().length > 0 || tagFilter.selected.value.length > 0)
const visibleCollapsed = computed(() => (searching.value ? new Set<string>() : collapsed.value))
const allGroupIds = computed(() => groupIds(listed.value))
const canCollapse = computed(() => !searching.value && allGroupIds.value.some(id => !collapsed.value.has(id)))
const canExpand = computed(() => !searching.value && allGroupIds.value.some(id => collapsed.value.has(id)))

const editor = useProjectEditor({
  onChange: () => {
    now.value = new Date()
  },
})

const actions: Record<Exclude<ProjectAction, Shortcut>, (project: Project) => unknown> = {
  'toggle-pin': editor.togglePin,
  'toggle-archive': editor.toggleArchive,
  'edit': editor.openEdit,
  'remove': editor.openDelete,
}

function onAction(action: ProjectAction, project: Project): void {
  if (isShortcut(action)) {
    launch(project, action)
    return
  }
  actions[action](project)
}

const helpOpen = ref(false)
const orderedProjects = computed(() => (view.value === 'table'
  ? flattenTree(visibleProjects.value, node => !visibleCollapsed.value.has(node.id)).map(item => item.node)
  : cardOrder(cardGroups(visibleProjects.value), visibleCollapsed.value)))

const pageCommands: Record<PageCommand, () => void> = {
  'focus-search': () => search.value?.focus(),
  'new': editor.openCreate,
  'toggle-view': () => {
    view.value = view.value === 'table' ? 'cards' : 'table'
  },
  'help': () => {
    helpOpen.value = true
  },
}

useListKeyboard(orderedProjects, {
  action: onAction,
  page: command => pageCommands[command](),
  toggleGroup,
  isCollapsed: id => visibleCollapsed.value.has(id),
})
</script>

<template>
  <div class="page">
    <PageHeader title="Projects">
      <SegmentedControl v-model="view" label="View" :options="viewOptions" />
      <button type="button" class="btn btn-primary" @click="editor.openCreate">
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
        <span v-if="healthState" class="pill" :class="`pill-${healthState.tone}`" data-testid="health-pill">
          {{ healthState.label }}
        </span>
      </section>

      <section v-if="view === 'table'" class="stats">
        <StatCard label="Projects" :value="stats.projects" hint="Registered in Hangar" accent="var(--color-accent)" class="rise" style="--i: 0" />
        <StatCard label="Groups" :value="stats.groups" hint="Folders with sub-projects" accent="#7c5cff" class="rise" style="--i: 1" />
        <StatCard label="Pinned" :value="stats.pinned" hint="Always on top" accent="#2f7df6" class="rise" style="--i: 2" />
        <StatCard label="Opened this week" :value="stats.openedThisWeek" hint="Last 7 days" accent="#14b8a6" class="rise" style="--i: 3" />
      </section>

      <section class="card list">
        <header class="list-header">
          <div>
            <h3 class="list-title">All projects</h3>
            <p class="list-subtitle">Pinned first, then {{ SORT_LABELS[sort] }}. Groups list their sub-projects.</p>
          </div>
          <div class="list-tools">
            <ToggleSwitch v-if="archived" v-model="showArchived" data-testid="show-archived">
              <span class="toggle-label">Show archived <span class="mono">({{ archived }})</span></span>
            </ToggleSwitch>
            <button type="button" class="icon-btn keys-btn" title="Keyboard shortcuts (?)" aria-label="Keyboard shortcuts" data-testid="keyboard-help-button" @click="helpOpen = true">
              <Keyboard :size="16" />
            </button>
            <TreeControls
              :can-expand="canExpand"
              :can-collapse="canCollapse"
              @expand-all="expandAll"
              @collapse-all="collapseAll(allGroupIds)"
            />
            <label class="search">
              <Search :size="15" />
              <input ref="search" v-model="query" type="search" name="search" placeholder="Search name, tag or stack" autocomplete="off" @keydown.esc="search?.blur()">
              <kbd class="kbd">/</kbd>
            </label>
          </div>
        </header>

        <TagFilter :tags="tags" :active="tagFilter.selected.value.length > 0" class="list-tags" @clear="tagFilter.clear" />

        <p v-if="editor.error && !editor.formOpen && !editor.deleting" class="banner banner-danger list-error" role="alert">{{ editor.error }}</p>

        <template v-if="projects.length">
          <p v-if="!visibleProjects.length" class="no-match" data-testid="no-match">{{ noMatch }}</p>
          <ProjectTable
            v-else-if="view === 'table'"
            :projects="visibleProjects"
            :insights="insights ?? {}"
            :insights-loading="insightsLoading"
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

        <SkeletonProjects v-else-if="isPending(status)" :variant="view" />

        <div v-else class="empty pop">
          <span class="empty-icon"><FolderPlus :size="22" /></span>
          <h4 class="empty-title">No projects yet</h4>
          <p class="empty-text">Add a folder from your projects root to open it in one click.</p>
          <button type="button" class="btn btn-primary" @click="editor.openCreate">
            <Plus :size="16" />
            Add your first project
          </button>
        </div>
      </section>
    </div>

    <ProjectDialogs :editor="editor" />
    <ListKeyboardHelp :open="helpOpen" @close="helpOpen = false" />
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
  width: 290px;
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

.keys-btn {
  border: 1px solid var(--color-border);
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

.list-tags {
  margin: 0 12px 14px;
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
