<script setup lang="ts">
import { ChartColumnBig, CircleSlash, ExternalLink, GitCommitHorizontal, RefreshCw, Skull } from 'lucide-vue-next'
import { computed } from 'vue'
import { ACTIVITY_STATUSES, STATS_RANGES, type ActivityStatus, type StatsRange } from '../../shared/types/stats'
import PageHeader from '../components/PageHeader.vue'
import SegmentedControl from '../components/SegmentedControl.vue'
import StatCard from '../components/StatCard.vue'
import ActivityChart, { type ChartSeries } from '../components/charts/ActivityChart.vue'
import Punchcard from '../components/charts/Punchcard.vue'
import RankedBars from '../components/charts/RankedBars.vue'
import SegmentedBar from '../components/charts/SegmentedBar.vue'
import { RemoteIcon } from '../utils/brand-icons'
import { errorMessage, formatRelativeTime, projectPagePath } from '../utils/projects'
import { PROVIDER_NAMES } from '../utils/shortcuts'
import { STACK_META, stackColor } from '../utils/stacks'
import {
  RANGE_LABELS,
  STATUS_META,
  bucketLabel,
  busiestSlot,
  forgotten,
  formatCount,
  mostActive,
  percentDelta,
  projectNames,
  remoteMix,
  share,
  stackMix,
  activityCounts,
  type RemoteKind,
} from '../utils/stats'

useHead({ title: 'Stats · Hangar' })

const SERIES_COLORS = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)']
const REMOTE_LABELS: Record<RemoteKind, string> = { ...PROVIDER_NAMES, other: 'Other host', none: 'No remote' }

const rangeCookie = useCookie<string>('hangar-stats-range', { default: () => '30d', sameSite: 'lax' })
const range = computed<StatsRange>({
  get: () => (STATS_RANGES as readonly string[]).includes(rangeCookie.value) ? rangeCookie.value as StatsRange : '30d',
  set: (value) => {
    rangeCookie.value = value
  },
})
const rangeOptions = STATS_RANGES.map(value => ({ value, label: RANGE_LABELS[value].short }))

const { stats, loading, refreshing, error, reload } = useStats(range)
const { projects } = useProjects()
const { insights } = useInsights()

const now = computed(() => new Date(stats.value?.generatedAt ?? Date.now()))
const names = computed(() => projectNames(projects.value))
const nameOf = (id: string): string => names.value.get(id) ?? 'Removed project'
const labels = computed(() => stats.value?.timeline.map(point => bucketLabel(point.start, stats.value!.bucket)) ?? [])
const busy = computed(() => loading.value || refreshing.value)

const series = computed<ChartSeries[]>(() => {
  const data = stats.value
  if (!data) {
    return []
  }
  if (!data.topSeries.length) {
    return [{ key: 'all', label: 'All projects', color: 'var(--chart-accent)', values: data.otherValues, area: true }]
  }
  return [
    ...data.topSeries.map((item, index) => ({
      key: item.projectId,
      label: nameOf(item.projectId),
      color: SERIES_COLORS[index]!,
      values: item.values,
      area: index === 0,
    })),
    { key: 'other', label: 'Other projects', color: 'var(--chart-other)', values: data.otherValues, dashed: true },
  ]
})

const counts = computed(() => activityCounts(stats.value?.projects ?? []))
const segments = computed(() => ACTIVITY_STATUSES.map((status: ActivityStatus) => ({
  key: status,
  label: STATUS_META[status].label,
  hint: STATUS_META[status].hint,
  value: counts.value[status],
  color: `var(--activity-${status})`,
  ink: `var(--activity-${status}-ink)`,
})))

const ids = computed(() => stats.value?.projects.map(project => project.projectId) ?? [])
const active = computed(() => mostActive(stats.value?.projects ?? []).map(item => ({
  key: item.projectId,
  label: nameOf(item.projectId),
  value: item.commits,
  display: formatCount(item.commits),
  status: item.status,
})))
const graveyard = computed(() => forgotten(stats.value?.projects ?? []))
const stacks = computed(() => stackMix(ids.value, insights.value ?? {}).map(row => ({
  key: row.key,
  icon: STACK_META[row.key].icon,
  color: stackColor(row.key),
  label: STACK_META[row.key].label,
  value: row.count,
  display: `${row.share}%`,
  title: `${STACK_META[row.key].label}: ${row.count} project${row.count === 1 ? '' : 's'}`,
})))
const remotes = computed(() => remoteMix(ids.value, insights.value ?? {}).map(row => ({
  key: row.key,
  provider: row.key === 'none' ? null : row.key,
  label: REMOTE_LABELS[row.key],
  value: row.count,
  display: `${row.share}%`,
  title: `${REMOTE_LABELS[row.key]}: ${row.count} project${row.count === 1 ? '' : 's'}`,
})))
const peak = computed(() => busiestSlot(stats.value?.punchcard ?? []))
const totals = computed(() => stats.value?.totals)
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

      <template v-if="stats && totals">
        <section class="page-intro">
          <div>
            <h2 class="page-intro-title">Your coding pulse</h2>
            <p class="page-intro-text">
              {{ formatCount(totals.commits) }} commit{{ totals.commits === 1 ? '' : 's' }} across {{ totals.committedProjects }} project{{ totals.committedProjects === 1 ? '' : 's' }} in {{ RANGE_LABELS[range].long }}.
            </p>
          </div>
          <span class="pill pill-success">{{ counts.active }} active project{{ counts.active === 1 ? '' : 's' }}</span>
        </section>

        <div class="dashboard" :class="{ refetching: busy }">
          <section class="kpis">
            <StatCard
              label="Commits"
              :value="totals.commits"
              accent="var(--chart-accent)"
              :delta="percentDelta(totals.commits, totals.previousCommits)"
              :delta-label="RANGE_LABELS[range].previous"
              hint="No commits in the previous period"
              :trend="stats.timeline.map(point => point.commits)"
              class="rise"
              style="--i: 0"
            />
            <StatCard
              label="Projects with commits"
              :value="totals.committedProjects"
              accent="var(--chart-2)"
              :delta="percentDelta(totals.committedProjects, totals.previousCommittedProjects)"
              :delta-label="RANGE_LABELS[range].previous"
              hint="None in the previous period"
              :trend="stats.timeline.map(point => point.activeProjects)"
              class="rise"
              style="--i: 1"
            />
            <StatCard
              label="Opened from Hangar"
              :value="totals.opened"
              accent="var(--chart-4)"
              :hint="`${share(totals.opened, totals.projects)}% of your projects`"
              :meter="share(totals.opened, totals.projects)"
              class="rise"
              style="--i: 2"
            />
            <StatCard
              label="Dead projects"
              :value="counts.dead"
              accent="var(--activity-dead)"
              :hint="`${share(counts.dead, totals.projects)}% idle for 6+ months`"
              :meter="share(counts.dead, totals.projects)"
              class="rise"
              style="--i: 3"
            />
          </section>

          <section class="row wide-left">
            <article class="card chart-card rise" style="--i: 4">
              <header class="chart-head">
                <div>
                  <h3 class="chart-title">Commit activity</h3>
                  <p class="chart-subtitle">Commits per {{ stats.bucket }} on each project's current branch, top 3 projects</p>
                </div>
              </header>
              <ActivityChart :labels="labels" :series="series" unit="Commits" />
            </article>

            <article class="card chart-card rise" style="--i: 5">
              <header class="chart-head">
                <div>
                  <h3 class="chart-title">Project health</h3>
                  <p class="chart-subtitle">Last commit or opening, today</p>
                </div>
              </header>
              <SegmentedBar :segments="segments" unit="projects" />
            </article>
          </section>

          <section class="row halves">
            <article class="card chart-card rise" style="--i: 6">
              <header class="chart-head">
                <div>
                  <h3 class="chart-title">Most active projects</h3>
                  <p class="chart-subtitle">Ranked by commits in {{ RANGE_LABELS[range].long }}</p>
                </div>
              </header>
              <RankedBars v-if="active.length" :rows="active">
                <template #label="{ index }">
                  <span class="rank mono">{{ String(index + 1).padStart(2, '0') }}</span>
                  <NuxtLink :to="projectPagePath(active[index]!.key)" class="project-link">{{ active[index]!.label }}</NuxtLink>
                  <span class="chip">
                    <span class="chip-dot" :style="{ background: `var(--activity-${active[index]!.status})` }" />
                    {{ STATUS_META[active[index]!.status].label }}
                  </span>
                </template>
              </RankedBars>
              <p v-else class="muted">No commit in {{ RANGE_LABELS[range].long }}.</p>
            </article>

            <article class="card chart-card rise" style="--i: 7">
              <header class="chart-head">
                <div>
                  <h3 class="chart-title">Recent activity</h3>
                  <p class="chart-subtitle">Latest commits and openings</p>
                </div>
                <span class="live mono"><span class="live-dot" />Live</span>
              </header>
              <ul v-if="stats.recent.length" class="feed">
                <li v-for="(event, index) in stats.recent" :key="`${event.kind}-${event.projectId}-${event.at}`" class="feed-item rise" :style="{ '--i': index }">
                  <span class="feed-icon" :class="event.kind">
                    <GitCommitHorizontal v-if="event.kind === 'commit'" :size="16" />
                    <ExternalLink v-else :size="15" />
                  </span>
                  <span class="feed-body">
                    <span class="feed-head">
                      <NuxtLink :to="projectPagePath(event.projectId)" class="project-link">{{ nameOf(event.projectId) }}</NuxtLink>
                      <span class="feed-time">{{ formatRelativeTime(event.at, now) }}</span>
                    </span>
                    <span class="feed-text">{{ event.kind === 'commit' ? event.message : 'Opened from Hangar' }}</span>
                  </span>
                </li>
              </ul>
              <p v-else class="muted">Nothing yet.</p>
            </article>
          </section>

          <section class="row wide-left">
            <article class="card chart-card rise" style="--i: 8">
              <header class="chart-head">
                <div>
                  <h3 class="chart-title">When you code</h3>
                  <p class="chart-subtitle">Commits by weekday and hour, {{ RANGE_LABELS[range].long }}</p>
                </div>
                <span v-if="peak" class="chip">Peak · {{ peak.day }} {{ String(peak.hour).padStart(2, '0') }}h</span>
              </header>
              <Punchcard :values="stats.punchcard" />
            </article>

            <article class="card chart-card rise" style="--i: 9">
              <header class="chart-head">
                <div>
                  <h3 class="chart-title">Stack mix</h3>
                  <p class="chart-subtitle">Share of projects using each stack</p>
                </div>
              </header>
              <RankedBars v-if="stacks.length" :rows="stacks" :max="100">
                <template #label="{ index }">
                  <span class="brand-tile" :style="{ color: stacks[index]!.color }">
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden="true"><path :d="stacks[index]!.icon" /></svg>
                  </span>
                  <span class="row-name">{{ stacks[index]!.label }}</span>
                </template>
              </RankedBars>
              <p v-else class="muted">No stack detected yet.</p>
            </article>
          </section>

          <section class="row halves">
            <article class="card chart-card rise" style="--i: 10">
              <header class="chart-head">
                <div>
                  <h3 class="chart-title">Graveyard</h3>
                  <p class="chart-subtitle">Dormant and dead projects, longest silence first</p>
                </div>
                <Skull :size="18" class="head-icon" />
              </header>
              <ul v-if="graveyard.length" class="graves">
                <li v-for="(item, index) in graveyard" :key="item.projectId" class="grave rise" :style="{ '--i': index }" data-testid="grave">
                  <NuxtLink :to="projectPagePath(item.projectId)" class="project-link">{{ nameOf(item.projectId) }}</NuxtLink>
                  <span class="chip">
                    <span class="chip-dot" :style="{ background: `var(--activity-${item.status})` }" />
                    {{ STATUS_META[item.status].label }}
                  </span>
                  <span class="grave-age">{{ item.lastActivityAt ? formatRelativeTime(item.lastActivityAt, now) : 'no commit found' }}</span>
                </li>
              </ul>
              <p v-else class="muted">No dormant project. Everything is alive.</p>
            </article>

            <article class="card chart-card rise" style="--i: 11">
              <header class="chart-head">
                <div>
                  <h3 class="chart-title">Where the code lives</h3>
                  <p class="chart-subtitle">Git hosting of your projects</p>
                </div>
              </header>
              <RankedBars v-if="remotes.length" :rows="remotes" :max="100">
                <template #label="{ index }">
                  <span class="brand-tile">
                    <RemoteIcon v-if="remotes[index]!.provider" :provider="remotes[index]!.provider!" :size="15" />
                    <CircleSlash v-else :size="15" />
                  </span>
                  <span class="row-name">{{ remotes[index]!.label }}</span>
                </template>
              </RankedBars>
            </article>
          </section>
        </div>
      </template>

      <div v-else-if="loading" class="dashboard" aria-busy="true" aria-label="Loading stats" data-testid="stats-skeleton">
        <section class="kpis">
          <div v-for="index in 4" :key="index" class="card skeleton-tile rise" :style="{ '--i': index }">
            <span class="skeleton" style="width: 40%; height: 11px" />
            <span class="skeleton" style="width: 55%; height: 28px" />
            <span class="skeleton" style="width: 70%; height: 12px" />
          </div>
        </section>
        <section class="row wide-left">
          <div class="card skeleton-block rise" style="--i: 5"><span class="skeleton fill" /></div>
          <div class="card skeleton-block rise" style="--i: 6"><span class="skeleton fill" /></div>
        </section>
      </div>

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

.kpis {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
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

.muted {
  color: var(--color-text-subtle);
  font-size: 13.5px;
}

.rank {
  flex: none;
  color: var(--color-text-subtle);
  font-size: 12px;
}

.project-link {
  overflow: hidden;
  color: var(--color-text);
  font-weight: 500;
  text-decoration: none;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.project-link:hover {
  color: var(--color-accent);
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

.feed {
  display: grid;
  gap: 16px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.feed-item {
  display: flex;
  gap: 12px;
  min-width: 0;
}

.feed-icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: var(--radius-sm);
}

.feed-icon.commit {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.feed-icon.open {
  background: light-dark(#eef4fe, #141d2c);
  color: var(--chart-2);
}

.feed-body {
  display: grid;
  gap: 2px;
  min-width: 0;
  flex: 1;
}

.feed-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  min-width: 0;
}

.feed-time {
  flex: none;
  color: var(--color-text-subtle);
  font-size: 12px;
}

.feed-text {
  overflow: hidden;
  color: var(--color-text-muted);
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.head-icon {
  color: var(--color-text-subtle);
}

.graves {
  display: grid;
  margin: 0;
  padding: 0;
  list-style: none;
}

.grave {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto 110px;
  align-items: center;
  gap: 12px;
  padding: 11px 0;
  border-bottom: 1px solid var(--color-border);
  font-size: 13.5px;
}

.grave:last-child {
  border-bottom: 0;
}

.grave-age {
  color: var(--color-text-muted);
  font-size: 12.5px;
  text-align: right;
}

.skeleton-tile {
  display: grid;
  gap: 12px;
  padding: 18px 20px;
}

.skeleton-block {
  height: 320px;
  padding: 22px 24px;
}

.skeleton.fill {
  height: 100%;
}

@keyframes pulse {
  50% {
    opacity: 0.35;
  }
}

@media (width <= 1200px) {
  .kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .wide-left,
  .halves {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
