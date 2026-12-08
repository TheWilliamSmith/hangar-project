<script setup lang="ts">
import ConfigTransfer from '../../components/settings/ConfigTransfer.vue'
import SettingsSection from '../../components/settings/SettingsSection.vue'

useHead({ title: 'Backup · Settings · Hangar' })
</script>

<template>
  <SettingsSection
    title="Backup"
    description="Export your projects, their notes and your settings to a JSON file, or import one. An import adds and updates projects, it never removes any."
  >
    <ConfigTransfer />
  </SettingsSection>
</template>
