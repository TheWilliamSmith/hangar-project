<script setup lang="ts">
import PageHeader from '../components/PageHeader.vue'
import ThemePicker from '../components/ThemePicker.vue'

useHead({ title: 'Settings · Hangar' })
</script>

<template>
  <div class="page">
    <PageHeader title="Settings" />

    <div class="page-content">
      <section class="page-intro">
        <div>
          <h2 class="page-intro-title">Settings</h2>
          <p class="page-intro-text">Preferences are stored in this browser.</p>
        </div>
      </section>

      <section class="card settings-section" aria-labelledby="appearance-title">
        <header class="section-head">
          <h3 id="appearance-title" class="list-title">Appearance</h3>
          <p class="list-subtitle">Choose how Hangar looks.</p>
        </header>
        <ThemePicker />
      </section>
    </div>
  </div>
</template>

<style scoped>
.settings-section {
  display: grid;
  gap: 18px;
  padding: 22px 24px 24px;
}

.section-head {
  display: grid;
  gap: 2px;
}
</style>
