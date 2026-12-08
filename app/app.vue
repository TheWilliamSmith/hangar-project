<script setup lang="ts">
import { useAccent } from './composables/settings/useAccent'
import { useTheme } from './composables/settings/useTheme'
import { accentStyle } from './utils/settings/accent'
import { themeColorMeta } from './utils/settings/theme'

const theme = useTheme()
const accent = useAccent()

useHead(() => ({
  htmlAttrs: { 'data-theme': theme.value, 'style': accentStyle(accent.value) },
  meta: themeColorMeta(theme.value),
}))
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
