<script setup lang="ts">
import AccentPicker from '../../components/settings/AccentPicker.vue'
import SettingsSection from '../../components/settings/SettingsSection.vue'
import ThemePicker from '../../components/settings/ThemePicker.vue'

useHead({ title: 'Appearance · Settings · Hangar' })
</script>

<template>
  <SettingsSection title="Theme" description="Choose how Hangar looks. Stored in this browser.">
    <ThemePicker />
  </SettingsSection>
  <SettingsSection title="Accent color" description="Used for highlights, active items, links, focus rings and charts. Stored in this browser.">
    <AccentPicker />
  </SettingsSection>
</template>
