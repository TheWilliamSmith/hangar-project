<script setup lang="ts">
import { useAccent } from './composables/settings/useAccent'
import { useAppearancePreferences } from './composables/settings/useAppearancePreferences'
import { useTheme } from './composables/settings/useTheme'
import { accentStyle } from './utils/settings/accent'
import { themeColorMeta } from './utils/settings/theme'

const theme = useTheme()
const accent = useAccent()
const { density, motion } = useAppearancePreferences()

useHead(() => ({
  htmlAttrs: { 'data-theme': theme.value, 'data-density': density.value, 'data-motion': motion.value, 'style': accentStyle(accent.value) },
  meta: themeColorMeta(theme.value),
}))
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
