<script setup lang="ts">
import SettingsSection from '../../components/SettingsSection.vue'
import ThemePicker from '../../components/ThemePicker.vue'

useHead({ title: 'Appearance · Settings · Hangar' })
</script>

<template>
  <SettingsSection title="Theme" description="Choose how Hangar looks. Stored in this browser.">
    <ThemePicker />
  </SettingsSection>
</template>
