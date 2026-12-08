<script setup lang="ts">
import { GitBranch } from 'lucide-vue-next'
import type { GitDetails } from '../../../../shared/types/details'
import type { ProjectInsight } from '../../../../shared/types/insight'
import { useDateFormat } from '../../../composables/settings/useDateFormat'
import { RemoteIcon } from '../../../utils/project/brand-icons'
import { formatDateTime } from '../../../utils/ui/format'
import SkeletonFacts from '../../skeletons/SkeletonFacts.vue'
import DetailSection from './DetailSection.vue'

withDefaults(defineProps<{
  git: GitDetails | null
  insight: ProjectInsight
  now: Date
  loading?: boolean
}>(), {
  loading: false,
})

const when = useDateFormat()
</script>

<template>
  <DetailSection title="Git" :icon="GitBranch">
    <SkeletonFacts v-if="loading" :rows="4" />
    <dl v-else-if="git" class="facts">
      <dt>Branch</dt>
      <dd class="mono">{{ insight.branch ?? 'Unknown' }}</dd>
      <dt>Remote</dt>
      <dd>
        <a v-if="insight.remote" :href="insight.remote.url" target="_blank" rel="noopener noreferrer" class="remote" data-testid="remote-link">
          <RemoteIcon :provider="insight.remote.provider" :size="14" />
          {{ insight.remote.url.replace(/^https:\/\//, '') }}
        </a>
        <span v-else class="muted">No remote</span>
      </dd>
      <dt>Last activity</dt>
      <dd>
        <template v-if="git.lastActivity">
          <span class="activity">{{ git.lastActivity.message }}</span>
          <span class="when" :title="formatDateTime(git.lastActivity.date)">{{ when(git.lastActivity.date, now) }}</span>
        </template>
        <span v-else class="muted">Unknown</span>
      </dd>
      <dt>Local branches</dt>
      <dd>
        <div v-if="git.branches.length" class="branches">
          <span
            v-for="branch in git.branches"
            :key="branch"
            class="tag"
            :class="{ current: branch === insight.branch }"
            data-testid="branch"
          >{{ branch }}</span>
          <span v-if="git.branchCount > git.branches.length" class="more">+{{ git.branchCount - git.branches.length }} more</span>
        </div>
        <span v-else class="muted">None</span>
      </dd>
    </dl>
    <p v-else class="muted">Not a git repository.</p>
  </DetailSection>
</template>

<style scoped>
.remote {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--color-text);
  text-decoration: none;
}

.remote:hover {
  color: var(--color-accent);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.activity {
  margin-right: 8px;
}

.when {
  color: var(--color-text-subtle);
  font-size: 12.5px;
}

.branches {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.tag.current {
  border-color: var(--color-accent-border);
  background: var(--color-accent-soft);
  color: var(--color-accent-strong);
}

.more {
  align-self: center;
  color: var(--color-text-subtle);
  font-size: 12px;
}
</style>
