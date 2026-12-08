<script setup lang="ts">
import SettingsSection from '../../components/settings/SettingsSection.vue'
import SidebarPagesPicker from '../../components/settings/SidebarPagesPicker.vue'
import SidebarPinnedPicker from '../../components/settings/SidebarPinnedPicker.vue'
import SidebarRecentPicker from '../../components/settings/SidebarRecentPicker.vue'

useHead({ title: 'Sidebar · Settings · Hangar' })
</script>

<template>
  <div class="sections">
    <SettingsSection title="Menu" description="The pages listed in the sidebar. Projects and Settings always stay. Stored in this browser.">
      <SidebarPagesPicker />
    </SettingsSection>
    <SettingsSection title="Recent projects" description="The projects you opened last, listed in the sidebar. Stored in this browser.">
      <SidebarRecentPicker />
    </SettingsSection>
    <SettingsSection title="Pinned projects" description="The projects you pinned, listed at the top of the sidebar. Stored in this browser.">
      <SidebarPinnedPicker />
    </SettingsSection>
  </div>
</template>

<style scoped>
.sections {
  display: contents;
}
</style>
