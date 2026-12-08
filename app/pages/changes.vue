<script setup lang="ts">
import { CircleCheck, RefreshCw } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import type { Project } from '../../shared/types/project'
import StatCard from '../components/charts/StatCard.vue'
import PageHeader from '../components/layout/PageHeader.vue'
import SkeletonChangeCards from '../components/skeletons/SkeletonChangeCards.vue'
import ToggleSwitch from '../components/ui/ToggleSwitch.vue'
import ProjectChangesCard from '../components/workspace/changes/ProjectChangesCard.vue'
import { useInsights } from '../composables/project/useInsights'
import { useLauncher } from '../composables/project/useLauncher'
import { useProjects } from '../composables/project/useProjects'
import { useSettings } from '../composables/settings/useSettings'
import { useWorkspacePreferences } from '../composables/settings/useWorkspacePreferences'
import { useChanges } from '../composables/workspace/useChanges'
import { errorMessage } from '../utils/ui/errors'
import { isPending } from '../utils/ui/fetch'
import { changesSummary, changesView } from '../utils/workspace/changes'

useHead({ title: 'Changes · Hangar' })

const { projects, update } = useProjects()
const { changes, status, error, refreshing, revalidate } = useChanges()
const { settings } = useSettings()
const { launch } = useLauncher()
const { insightOf } = useInsights()

const { hiddenChanges } = useWorkspacePreferences()
const showHidden = ref(hiddenChanges.value === 'shown')
const now = ref(new Date())
const toggleError = ref<string | null>(null)

const view = computed(() => changesView(projects.value, changes.value, showHidden.value))
const summary = computed(() => changesSummary(view.value.entries))
const loading = computed(() => isPending(status.value))
const busy = computed(() => loading.value || refreshing.value)

async function reload(): Promise<void> {
  now.value = new Date()
  await revalidate()
}

async function toggleHidden(project: Project): Promise<void> {
  toggleError.value = null
  try {
    await update(project.id, { hideChanges: !project.hideChanges })
  }
  catch (failure) {
    toggleError.value = errorMessage(failure)
  }
}
</script>

<template>
  <div class="page">
    <PageHeader title="Changes">
      <ToggleSwitch v-model="showHidden" data-testid="show-hidden">
        <span class="toggle-label">Show hidden <span class="mono">({{ view.hiddenCount }})</span></span>
      </ToggleSwitch>
      <button type="button" class="btn" :disabled="busy" @click="reload">
        <RefreshCw :size="16" :class="{ spinning: busy }" />
        Refresh
      </button>
    </PageHeader>

    <div class="page-content">
      <section class="page-intro">
        <div>
          <h2 class="page-intro-title">Work in progress</h2>
          <p class="page-intro-text">Uncommitted files and unpushed commits across your git projects. Read-only: commit from your editor or terminal.</p>
        </div>
      </section>

      <section class="stats">
        <StatCard label="Projects" :value="summary.projects" hint="With pending work" accent="var(--color-accent)" class="rise" style="--i: 0" />
        <StatCard label="Uncommitted files" :value="summary.files" hint="Modified, added, deleted or new" accent="#7c5cff" class="rise" style="--i: 1" />
        <StatCard label="Unpushed commits" :value="summary.unpushed" hint="Waiting for a push" accent="#2f7df6" class="rise" style="--i: 2" />
      </section>

      <p v-if="toggleError" class="banner banner-danger" role="alert">{{ toggleError }}</p>
      <p v-if="error" class="banner banner-danger" role="alert">Hangar could not read the git changes: {{ errorMessage(error) }}</p>

      <SkeletonChangeCards v-if="loading && !changes.length" />

      <TransitionGroup v-else-if="view.entries.length" tag="div" name="list" class="list">
        <ProjectChangesCard
          v-for="(entry, index) in view.entries"
          :key="entry.project.id"
          class="rise"
          :style="{ '--i': index }"
          :entry="entry"
          :shortcuts="settings.shortcuts.cards"
          :remote="insightOf(entry.project.id).remote"
          :now="now"
          @launch="(shortcut, project) => launch(project, shortcut)"
          @toggle-hidden="toggleHidden"
        />
      </TransitionGroup>

      <div v-else-if="!error" class="card empty pop">
        <span class="empty-icon"><CircleCheck :size="22" /></span>
        <h3 class="empty-title">Everything is committed and pushed</h3>
        <p class="empty-text">
          {{ view.hiddenCount ? `${view.hiddenCount} hidden project${view.hiddenCount > 1 ? 's have' : ' has'} pending work.` : 'No pending work in your git projects.' }}
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.list {
  display: grid;
  gap: 12px;
}

@media (width <= 900px) {
  .stats {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
