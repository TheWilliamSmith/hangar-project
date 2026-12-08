<script setup lang="ts">
import SettingsSection from '../../components/settings/SettingsSection.vue'
import ShortcutMatrix from '../../components/settings/ShortcutMatrix.vue'

useHead({ title: 'Shortcuts · Settings · Hangar' })
</script>

<template>
  <SettingsSection title="Shortcuts" description="Choose the quick actions shown next to each project. Saved in Hangar for every browser.">
    <ShortcutMatrix />
  </SettingsSection>
</template>
