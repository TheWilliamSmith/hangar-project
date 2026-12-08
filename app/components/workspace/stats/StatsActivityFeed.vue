<script setup lang="ts">
import { ExternalLink, GitCommitHorizontal } from 'lucide-vue-next'
import type { ActivityEvent } from '../../../../shared/types/stats'
import { useDateFormat } from '../../../composables/settings/useDateFormat'
import { projectName } from '../../../utils/workspace/stats'
import ProjectLink from '../../project/ProjectLink.vue'

defineProps<{
  events: ActivityEvent[]
  names: Map<string, string>
  now: Date
}>()

const when = useDateFormat()
</script>

<template>
  <ul v-if="events.length" class="feed">
    <li v-for="(event, index) in events" :key="`${event.kind}-${event.projectId}-${event.at}`" class="feed-item rise" :style="{ '--i': index }">
      <span class="feed-icon" :class="event.kind">
        <GitCommitHorizontal v-if="event.kind === 'commit'" :size="16" />
        <ExternalLink v-else :size="15" />
      </span>
      <span class="feed-body">
        <span class="feed-head">
          <ProjectLink :project-id="event.projectId" :name="projectName(names, event.projectId)" />
          <span class="feed-time">{{ when(event.at, now) }}</span>
        </span>
        <span class="feed-text">{{ event.kind === 'commit' ? event.message : 'Opened from Hangar' }}</span>
      </span>
    </li>
  </ul>
  <p v-else class="muted">Nothing yet.</p>
</template>

<style scoped>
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
</style>
