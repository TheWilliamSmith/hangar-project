<script setup lang="ts">
import { CirclePause, CirclePlay, Container, RefreshCw, Square } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import type { RuntimeContainer, RuntimeGroup } from '../../shared/types/runtime'
import StatCard from '../components/charts/StatCard.vue'
import PageHeader from '../components/layout/PageHeader.vue'
import SkeletonChangeCards from '../components/skeletons/SkeletonChangeCards.vue'
import ConfirmDialog from '../components/ui/ConfirmDialog.vue'
import SegmentedControl from '../components/ui/SegmentedControl.vue'
import TreeControls from '../components/ui/TreeControls.vue'
import RuntimeGroupCard from '../components/workspace/runtime/RuntimeGroupCard.vue'
import { useLauncher } from '../composables/project/useLauncher'
import { useProjects } from '../composables/project/useProjects'
import { useCollapsedGroups } from '../composables/ui/useCollapsedGroups'
import { useCookieChoice } from '../composables/ui/useCookieChoice'
import { useRuntime } from '../composables/workspace/useRuntime'
import { errorMessage } from '../utils/ui/errors'
import { formatRelativeTime } from '../utils/ui/format'
import { groupsOf, RUNTIME_VIEWS, runtimeSummary } from '../utils/workspace/runtime'
import { projectNames } from '../utils/workspace/stats'

useHead({ title: 'Running · Hangar' })

const { overview, loading, status, error, refresh } = useRuntime()
const { projects } = useProjects()
const { relaunch, stop, error: launchError } = useLauncher()

const confirmingStopAll = ref(false)
const stopping = ref(false)

const view = useCookieChoice('hangar-running-view', RUNTIME_VIEWS, 'running')

const groups = computed(() => overview.value?.groups ?? [])
const summary = computed(() => runtimeSummary(groups.value))
const shown = computed(() => groupsOf(groups.value, view.value))
const names = computed(() => projectNames(projects.value))
const viewOptions = computed(() => [
  { value: 'running' as const, label: `Running · ${summary.value.running}`, icon: CirclePlay },
  { value: 'stopped' as const, label: `Stopped · ${summary.value.stopped}`, icon: CirclePause },
])
const { collapsed, toggle, collapseAll, expandAll } = useCollapsedGroups('hangar-running-collapsed')
const canCollapse = computed(() => shown.value.some(group => !collapsed.value.has(group.key)))
const canExpand = computed(() => shown.value.some(group => collapsed.value.has(group.key)))
const checked = computed(() => (overview.value ? formatRelativeTime(overview.value.checkedAt, new Date()) : null))

function nameOf(group: RuntimeGroup): string | null {
  return group.projectId ? names.value.get(group.projectId) ?? null : null
}

const stopAllMessage = computed(() => {
  const stacks = groups.value.filter(group => group.running && !group.self).length
  const keeps = groups.value.some(group => group.self) ? ' Hangar’s own stack keeps running.' : ''
  return `A Warp tab runs docker stop for ${summary.value.stoppable} container${summary.value.stoppable === 1 ? '' : 's'} in ${stacks} stack${stacks === 1 ? '' : 's'}.${keeps}`
})

async function stopAll(): Promise<void> {
  stopping.value = true
  await stop({}, 'everything')
  stopping.value = false
  confirmingStopAll.value = !!launchError.value
}

function stopGroup(group: RuntimeGroup): Promise<void> {
  return stop({ key: group.key }, group.name)
}

function stopContainer(group: RuntimeGroup, container: RuntimeContainer): Promise<void> {
  return stop({ key: group.key, container: container.id }, container.service ?? container.name)
}
</script>

<template>
  <div class="page">
    <PageHeader title="Running">
      <SegmentedControl v-model="view" label="Show" :options="viewOptions" />
      <TreeControls
        :can-expand="canExpand"
        :can-collapse="canCollapse"
        @expand-all="expandAll"
        @collapse-all="collapseAll(groups.map(group => group.key))"
      />
      <button
        v-if="view === 'running' && summary.stoppable"
        type="button"
        class="btn"
        data-testid="stop-all"
        @click="confirmingStopAll = true"
      >
        <Square :size="14" />
        Stop all
      </button>
      <button type="button" class="btn" :disabled="status === 'pending'" @click="refresh()">
        <RefreshCw :size="16" :class="{ spinning: status === 'pending' }" />
        Refresh
      </button>
    </PageHeader>

    <div class="page-content">
      <section class="page-intro">
        <div>
          <h2 class="page-intro-title">What runs on your machine</h2>
          <p class="page-intro-text">
            Docker containers, compose stacks and dev containers, refreshed every 10 seconds.
            Hangar only reads Docker: stopping and relaunching run in Warp, dev containers reopen in VS Code.
          </p>
        </div>
        <span v-if="checked" class="checked mono">Checked {{ checked }}</span>
      </section>

      <section class="stats">
        <StatCard label="Stacks running" :value="summary.running" hint="Compose, dev containers, containers" accent="var(--color-success)" class="rise" style="--i: 0" />
        <StatCard label="Containers up" :value="summary.containers" hint="In a running state" accent="var(--chart-2)" class="rise" style="--i: 1" />
        <StatCard label="Projects running" :value="summary.projects" hint="Matched to a Hangar project" accent="var(--color-accent)" class="rise" style="--i: 2" />
        <StatCard label="Stopped" :value="summary.stopped" hint="Ready to relaunch" accent="var(--color-text-subtle)" class="rise" style="--i: 3" />
      </section>

      <p v-if="overview && !overview.available" class="banner banner-warning" role="status" data-testid="docker-unavailable">
        {{ overview.message }}
      </p>
      <p v-if="error" class="banner banner-danger" role="alert">Hangar could not read Docker: {{ errorMessage(error) }}</p>

      <SkeletonChangeCards v-if="loading" />

      <TransitionGroup v-else-if="shown.length" tag="div" name="list" class="list">
        <RuntimeGroupCard
          v-for="(group, index) in shown"
          :key="group.key"
          class="rise"
          :style="{ '--i': index }"
          :group="group"
          :project-name="nameOf(group)"
          :collapsed="collapsed.has(group.key)"
          @toggle="toggle"
          @relaunch="relaunch"
          @stop="stopGroup"
          @stop-container="stopContainer"
        />
      </TransitionGroup>

      <div v-else-if="overview?.available" class="card empty pop">
        <span class="empty-icon"><Container :size="22" /></span>
        <h3 class="empty-title">{{ view === 'running' ? 'Nothing is running' : 'Nothing is stopped' }}</h3>
        <p class="empty-text">
          {{ view === 'running' ? 'Start a project from its page or relaunch one from the Stopped view.' : 'Stopped containers and compose stacks show up here.' }}
        </p>
      </div>
    </div>

    <ConfirmDialog
      :open="confirmingStopAll"
      title="Stop everything"
      :message="stopAllMessage"
      confirm-label="Stop all"
      :pending="stopping"
      :error="confirmingStopAll ? launchError : null"
      @close="confirmingStopAll = false"
      @confirm="stopAll"
    />
  </div>
</template>

<style scoped>
.page-intro {
  align-items: flex-end;
}

.checked {
  flex: none;
  color: var(--color-text-subtle);
  font-size: 12px;
}

.stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.list {
  display: grid;
  gap: 12px;
}

@media (width <= 1100px) {
  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
