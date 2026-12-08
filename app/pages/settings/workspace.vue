<script setup lang="ts">
import ChangesFilesPicker from '../../components/settings/ChangesFilesPicker.vue'
import HiddenChangesPicker from '../../components/settings/HiddenChangesPicker.vue'
import SettingsSection from '../../components/settings/SettingsSection.vue'
import StartPagePicker from '../../components/settings/StartPagePicker.vue'
import StatsRangePicker from '../../components/settings/StatsRangePicker.vue'

useHead({ title: 'Workspace · Settings · Hangar' })
</script>

<template>
  <div class="sections">
    <SettingsSection title="Start page" description="The page Hangar opens on. The Projects link still goes to the project list. Stored in this browser.">
      <StartPagePicker />
    </SettingsSection>
    <SettingsSection title="Changes: files per project" description="How many changed files each card lists before Show all. Stored in this browser.">
      <ChangesFilesPicker />
    </SettingsSection>
    <SettingsSection title="Changes: hidden projects" description="Whether the projects you hid from Changes show when the page opens. Stored in this browser.">
      <HiddenChangesPicker />
    </SettingsSection>
    <SettingsSection title="Stats: default period" description="The period Stats opens on. The switch on the page changes it too. Stored in this browser.">
      <StatsRangePicker />
    </SettingsSection>
  </div>
</template>

<style scoped>
.sections {
  display: contents;
}
</style>
