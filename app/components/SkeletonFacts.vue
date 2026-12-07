<script setup lang="ts">
withDefaults(defineProps<{
  rows?: number
}>(), {
  rows: 4,
})

const WIDTHS = ['70%', '45%', '85%', '55%', '65%', '40%']
</script>

<template>
  <div class="skeleton-facts" aria-hidden="true" data-testid="skeleton">
    <template v-for="row in rows" :key="row">
      <span class="skeleton label" />
      <span class="skeleton value" :style="{ width: WIDTHS[(row - 1) % WIDTHS.length] }" />
    </template>
  </div>
</template>

<style scoped>
.skeleton-facts {
  display: grid;
  grid-template-columns: 130px minmax(0, 1fr);
  gap: 14px 16px;
  align-items: center;
}

.label {
  width: 72px;
  height: 12px;
}

.value {
  height: 14px;
}
</style>
