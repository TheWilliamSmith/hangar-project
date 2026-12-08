<script setup lang="ts">
import type { ActivityStatus, ProjectStats, StatsRange } from '../../../../shared/types/stats'
import { percentDelta, RANGE_LABELS, share } from '../../../utils/workspace/stats'
import StatCard from '../../charts/StatCard.vue'

defineProps<{
  stats: ProjectStats
  counts: Record<ActivityStatus, number>
  range: StatsRange
}>()
</script>

<template>
  <section class="kpis">
    <StatCard
      label="Commits"
      :value="stats.totals.commits"
      accent="var(--chart-accent)"
      :delta="percentDelta(stats.totals.commits, stats.totals.previousCommits)"
      :delta-label="RANGE_LABELS[range].previous"
      hint="No commits in the previous period"
      :trend="stats.timeline.map(point => point.commits)"
      class="rise"
      style="--i: 0"
    />
    <StatCard
      label="Projects with commits"
      :value="stats.totals.committedProjects"
      accent="var(--chart-2)"
      :delta="percentDelta(stats.totals.committedProjects, stats.totals.previousCommittedProjects)"
      :delta-label="RANGE_LABELS[range].previous"
      hint="None in the previous period"
      :trend="stats.timeline.map(point => point.activeProjects)"
      class="rise"
      style="--i: 1"
    />
    <StatCard
      label="Opened from Hangar"
      :value="stats.totals.opened"
      accent="var(--chart-4)"
      :hint="`${share(stats.totals.opened, stats.totals.projects)}% of your projects`"
      :meter="share(stats.totals.opened, stats.totals.projects)"
      class="rise"
      style="--i: 2"
    />
    <StatCard
      label="Dead projects"
      :value="counts.dead"
      accent="var(--activity-dead)"
      :hint="`${share(counts.dead, stats.totals.projects)}% idle for 6+ months`"
      :meter="share(counts.dead, stats.totals.projects)"
      class="rise"
      style="--i: 3"
    />
  </section>
</template>

<style scoped>
.kpis {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

@media (width <= 1200px) {
  .kpis {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
