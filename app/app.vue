<script setup lang="ts">
import { themeColorMeta } from './utils/theme'

const theme = useTheme()

useHead(() => ({
  htmlAttrs: { 'data-theme': theme.value },
  meta: themeColorMeta(theme.value),
}))
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
