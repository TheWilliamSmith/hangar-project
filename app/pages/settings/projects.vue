<script setup lang="ts">
import NameActionPicker from '../../components/settings/NameActionPicker.vue'
import ProjectDetailsPicker from '../../components/settings/ProjectDetailsPicker.vue'
import ProjectSortPicker from '../../components/settings/ProjectSortPicker.vue'
import ProjectViewPicker from '../../components/settings/ProjectViewPicker.vue'
import SettingsSection from '../../components/settings/SettingsSection.vue'

useHead({ title: 'Projects · Settings · Hangar' })
</script>

<template>
  <div class="sections">
    <SettingsSection title="Default view" description="How the project list opens. The switch on the page changes it too. Stored in this browser.">
      <ProjectViewPicker />
    </SettingsSection>
    <SettingsSection title="Sort order" description="Order of the projects inside each folder. Pinned projects always come first. Stored in this browser.">
      <ProjectSortPicker />
    </SettingsSection>
    <SettingsSection title="Details" description="What each card and each table row shows next to the name. Stored in this browser.">
      <ProjectDetailsPicker />
    </SettingsSection>
    <SettingsSection title="Click on a project name" description="In the table, on cards and in the sidebar. Stored in this browser.">
      <NameActionPicker />
    </SettingsSection>
  </div>
</template>

<style scoped>
.sections {
  display: contents;
}
</style>
