<script setup lang="ts">
import { ChartColumnBig, CircleSlash, RefreshCw, Skull } from 'lucide-vue-next'
import { computed } from 'vue'
import { STATS_RANGES } from '../../shared/types/stats'
import ActivityChart from '../components/charts/ActivityChart.vue'
import ChartCard from '../components/charts/ChartCard.vue'
import Punchcard from '../components/charts/Punchcard.vue'
import RankedBars from '../components/charts/RankedBars.vue'
import SegmentedBar from '../components/charts/SegmentedBar.vue'
import PageHeader from '../components/layout/PageHeader.vue'
import ProjectLink from '../components/project/ProjectLink.vue'
import SkeletonStats from '../components/skeletons/SkeletonStats.vue'
import SegmentedControl from '../components/ui/SegmentedControl.vue'
import ActivityStatusChip from '../components/workspace/stats/ActivityStatusChip.vue'
import StatsActivityFeed from '../components/workspace/stats/StatsActivityFeed.vue'
import StatsGraveyard from '../components/workspace/stats/StatsGraveyard.vue'
import StatsKpis from '../components/workspace/stats/StatsKpis.vue'
import { useInsights } from '../composables/project/useInsights'
import { useProjects } from '../composables/project/useProjects'
import { useWorkspacePreferences } from '../composables/settings/useWorkspacePreferences'
import { useStats } from '../composables/workspace/useStats'
import { RemoteIcon } from '../utils/project/brand-icons'
import { errorMessage } from '../utils/ui/errors'
import { counted, formatCount } from '../utils/ui/format'
import {
  activityCounts,
  activitySeries,
  bucketLabel,
  busiestSlot,
  forgotten,
  healthSegments,
  projectNames,
  RANGE_LABELS,
  rankedProjects,
  remoteShares,
  stackShares,
} from '../utils/workspace/stats'

useHead({ title: 'Stats · Hangar' })

const { statsRange: range } = useWorkspacePreferences()
const rangeOptions = STATS_RANGES.map(value => ({ value, label: RANGE_LABELS[value].short }))

const { stats, loading, refreshing, error, reload } = useStats(range)
const { projects } = useProjects()
const { insights } = useInsights()

const now = computed(() => new Date(stats.value?.generatedAt ?? Date.now()))
const names = computed(() => projectNames(projects.value))
const busy = computed(() => loading.value || refreshing.value)
const activities = computed(() => stats.value?.projects ?? [])
const ids = computed(() => activities.value.map(project => project.projectId))

const labels = computed(() => stats.value?.timeline.map(point => bucketLabel(point.start, stats.value!.bucket)) ?? [])
const series = computed(() => (stats.value ? activitySeries(stats.value, names.value) : []))
const counts = computed(() => activityCounts(activities.value))
const segments = computed(() => healthSegments(counts.value))
const active = computed(() => rankedProjects(activities.value, names.value))
const graveyard = computed(() => forgotten(activities.value))
const stacks = computed(() => stackShares(ids.value, insights.value ?? {}))
const remotes = computed(() => remoteShares(ids.value, insights.value ?? {}))
const peak = computed(() => busiestSlot(stats.value?.punchcard ?? []))
</script>

<template>
  <div class="page">
    <PageHeader title="Stats">
      <SegmentedControl v-model="range" label="Period" :options="rangeOptions" />
      <button type="button" class="btn" :disabled="busy" @click="reload">
        <RefreshCw :size="16" :class="{ spinning: busy }" />
        Refresh
      </button>
    </PageHeader>

    <div class="page-content">
      <p v-if="error" class="banner banner-danger" role="alert">Hangar could not read the git history: {{ errorMessage(error) }}</p>

      <template v-if="stats">
        <section class="page-intro">
          <div>
            <h2 class="page-intro-title">Your coding pulse</h2>
            <p class="page-intro-text">
              {{ formatCount(stats.totals.commits) }} commit{{ stats.totals.commits === 1 ? '' : 's' }} across {{ counted(stats.totals.committedProjects, 'project', 'projects') }} in {{ RANGE_LABELS[range].long }}.
            </p>
          </div>
          <span class="pill pill-success">{{ counted(counts.active, 'active project', 'active projects') }}</span>
        </section>

        <div class="dashboard" :class="{ refetching: busy }">
          <StatsKpis :stats="stats" :counts="counts" :range="range" />

          <section class="row wide-left">
            <ChartCard title="Commit activity" :subtitle="`Commits per ${stats.bucket} on each project's current branch, top 3 projects`" class="rise" style="--i: 4">
              <ActivityChart :labels="labels" :series="series" unit="Commits" />
            </ChartCard>

            <ChartCard title="Project health" subtitle="Last commit or opening, today" class="rise" style="--i: 5">
              <SegmentedBar :segments="segments" unit="projects" />
            </ChartCard>
          </section>

          <section class="row halves">
            <ChartCard title="Most active projects" :subtitle="`Ranked by commits in ${RANGE_LABELS[range].long}`" class="rise" style="--i: 6">
              <RankedBars v-if="active.length" :rows="active">
                <template #label="{ index }">
                  <span class="rank mono">{{ String(index + 1).padStart(2, '0') }}</span>
                  <ProjectLink :project-id="active[index]!.key" :name="active[index]!.label" />
                  <ActivityStatusChip :status="active[index]!.status" />
                </template>
              </RankedBars>
              <p v-else class="muted">No commit in {{ RANGE_LABELS[range].long }}.</p>
            </ChartCard>

            <ChartCard title="Recent activity" subtitle="Latest commits and openings" class="rise" style="--i: 7">
              <template #actions>
                <span class="live mono"><span class="live-dot" />Live</span>
              </template>
              <StatsActivityFeed :events="stats.recent" :names="names" :now="now" />
            </ChartCard>
          </section>

          <section class="row wide-left">
            <ChartCard title="When you code" :subtitle="`Commits by weekday and hour, ${RANGE_LABELS[range].long}`" class="rise" style="--i: 8">
              <template v-if="peak" #actions>
                <span class="chip">Peak · {{ peak.day }} {{ String(peak.hour).padStart(2, '0') }}h</span>
              </template>
              <Punchcard :values="stats.punchcard" />
            </ChartCard>

            <ChartCard title="Stack mix" subtitle="Share of projects using each stack" class="rise" style="--i: 9">
              <RankedBars v-if="stacks.length" :rows="stacks" :max="100">
                <template #label="{ index }">
                  <span class="brand-tile" :style="{ color: stacks[index]!.color }">
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path :d="stacks[index]!.icon" /></svg>
                  </span>
                  <span class="row-name">{{ stacks[index]!.label }}</span>
                </template>
              </RankedBars>
              <p v-else class="muted">No stack detected yet.</p>
            </ChartCard>
          </section>

          <section class="row halves">
            <ChartCard title="Graveyard" subtitle="Dormant and dead projects, longest silence first" class="rise" style="--i: 10">
              <template #actions>
                <Skull :size="18" class="head-icon" />
              </template>
              <StatsGraveyard :projects="graveyard" :names="names" :now="now" />
            </ChartCard>

            <ChartCard title="Where the code lives" subtitle="Git hosting of your projects" class="rise" style="--i: 11">
              <RankedBars v-if="remotes.length" :rows="remotes" :max="100">
                <template #label="{ index }">
                  <span class="brand-tile">
                    <RemoteIcon v-if="remotes[index]!.provider" :provider="remotes[index]!.provider!" :size="15" />
                    <CircleSlash v-else :size="15" />
                  </span>
                  <span class="row-name">{{ remotes[index]!.label }}</span>
                </template>
              </RankedBars>
            </ChartCard>
          </section>
        </div>
      </template>

      <SkeletonStats v-else-if="loading" />

      <div v-else-if="!error" class="card empty pop">
        <span class="empty-icon"><ChartColumnBig :size="22" /></span>
        <h3 class="empty-title">No stats yet</h3>
        <p class="empty-text">Add git projects to Hangar to see your activity here.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dashboard {
  display: grid;
  gap: 20px;
  transition: opacity var(--duration-base) ease;
}

.dashboard.refetching {
  opacity: 0.55;
}

.row {
  display: grid;
  gap: 20px;
  align-items: stretch;
}

.wide-left {
  grid-template-columns: minmax(0, 2fr) minmax(280px, 1fr);
}

.halves {
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
}

.rank {
  flex: none;
  color: var(--color-text-subtle);
  font-size: 12px;
}

.row-name {
  overflow: hidden;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.brand-tile {
  display: grid;
  flex: none;
  place-items: center;
  width: 28px;
  height: 28px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface-muted);
  color: var(--color-text);
}

.live {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--color-success);
  font-size: 11px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.live-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentcolor;
  animation: pulse 1.8s ease-in-out infinite;
}

.head-icon {
  color: var(--color-text-subtle);
}

@keyframes pulse {
  50% {
    opacity: 0.35;
  }
}

@media (width <= 1200px) {
  .wide-left,
  .halves {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
