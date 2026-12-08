<script setup lang="ts">
import SettingsSection from '../../components/settings/SettingsSection.vue'
import VscodeWindowPicker from '../../components/settings/VscodeWindowPicker.vue'

useHead({ title: 'Editor · Settings · Hangar' })
</script>

<template>
  <SettingsSection title="VS Code" description="Where a project opens from Hangar. Saved in Hangar for every browser.">
    <VscodeWindowPicker />
  </SettingsSection>
</template>
