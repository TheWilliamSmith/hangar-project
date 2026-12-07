<script setup lang="ts">
import { accentStyle } from './utils/accent'
import { themeColorMeta } from './utils/theme'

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
