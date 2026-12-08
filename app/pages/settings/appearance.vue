<script setup lang="ts">
import AccentPicker from '../../components/settings/AccentPicker.vue'
import DateStylePicker from '../../components/settings/DateStylePicker.vue'
import DensityPicker from '../../components/settings/DensityPicker.vue'
import MotionPicker from '../../components/settings/MotionPicker.vue'
import SettingsSection from '../../components/settings/SettingsSection.vue'
import ThemePicker from '../../components/settings/ThemePicker.vue'

useHead({ title: 'Appearance · Settings · Hangar' })
</script>

<template>
  <div class="sections">
    <SettingsSection title="Theme" description="Choose how Hangar looks. Stored in this browser.">
      <ThemePicker />
    </SettingsSection>
    <SettingsSection title="Accent color" description="Used for highlights, active items, links, focus rings and charts. Stored in this browser.">
      <AccentPicker />
    </SettingsSection>
    <SettingsSection title="Density" description="Spacing of the project list, cards and sidebar. Stored in this browser.">
      <DensityPicker />
    </SettingsSection>
    <SettingsSection title="Animations" description="Entrance effects, charts and transitions. Stored in this browser.">
      <MotionPicker />
    </SettingsSection>
    <SettingsSection title="Dates" description="How Hangar shows when something happened. Hover a date to see the other form. Stored in this browser.">
      <DateStylePicker />
    </SettingsSection>
  </div>
</template>

<style scoped>
.sections {
  display: contents;
}
</style>
