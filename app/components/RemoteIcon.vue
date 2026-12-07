<script setup lang="ts">
import { GitFork } from 'lucide-vue-next'
import { siBitbucket, siGithub, siGitlab } from 'simple-icons'
import { computed } from 'vue'
import type { RemoteProvider } from '../../shared/types/insight'

const props = withDefaults(defineProps<{
  provider: RemoteProvider
  size?: number
}>(), {
  size: 16,
})

const BRAND_PATHS: Record<Exclude<RemoteProvider, 'other'>, string> = {
  github: siGithub.path,
  gitlab: siGitlab.path,
  bitbucket: siBitbucket.path,
}

const path = computed(() => (props.provider === 'other' ? null : BRAND_PATHS[props.provider]))
</script>

<template>
  <svg v-if="path" :width="size" :height="size" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" :data-provider="provider">
    <path :d="path" />
  </svg>
  <GitFork v-else :size="size" :data-provider="provider" />
</template>
