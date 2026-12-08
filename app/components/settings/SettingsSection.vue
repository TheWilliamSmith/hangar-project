<script setup lang="ts">
defineProps<{
  title: string
  description: string
}>()
</script>

<template>
  <section class="card settings-section">
    <header class="section-head">
      <h3 class="list-title">{{ title }}</h3>
      <p class="list-subtitle">{{ description }}</p>
    </header>
    <slot />
  </section>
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
