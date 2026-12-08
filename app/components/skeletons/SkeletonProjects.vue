<script setup lang="ts">
withDefaults(defineProps<{
  variant: 'table' | 'cards'
  count?: number
}>(), {
  count: 6,
})

const NAME_WIDTHS = ['42%', '58%', '36%', '64%', '48%', '52%']
</script>

<template>
  <div class="skeleton-projects" :class="variant" aria-busy="true" aria-label="Loading projects" data-testid="skeleton">
    <template v-if="variant === 'table'">
      <div v-for="index in count" :key="index" class="row rise" :style="{ '--i': index }">
        <span class="skeleton dot" />
        <span class="skeleton" :style="{ width: NAME_WIDTHS[(index - 1) % NAME_WIDTHS.length] }" />
        <span class="skeleton path" />
        <span class="skeleton pill" />
        <span class="skeleton short" />
      </div>
    </template>
    <template v-else>
      <div v-for="index in count" :key="index" class="card-skeleton rise" :style="{ '--i': index }">
        <span class="skeleton title" :style="{ width: NAME_WIDTHS[(index - 1) % NAME_WIDTHS.length] }" />
        <span class="skeleton path" />
        <div class="buttons">
          <span class="skeleton button" />
          <span class="skeleton button" />
          <span class="skeleton button" />
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.skeleton-projects {
  display: grid;
  padding: 0 12px 16px;
}

.table {
  gap: 0;
}

.row {
  display: grid;
  grid-template-columns: 18px minmax(0, 1.4fr) minmax(0, 1.6fr) 90px 70px;
  align-items: center;
  gap: 18px;
  height: 52px;
  padding: 0 12px;
  border-bottom: 1px solid var(--color-border);
}

.row .skeleton {
  height: 12px;
}

.row .dot {
  width: 16px;
  height: 16px;
  border-radius: 5px;
}

.row .path {
  width: 80%;
}

.row .pill {
  height: 20px;
  border-radius: 999px;
}

.cards {
  gap: 8px;
}

.card-skeleton {
  display: grid;
  gap: 12px;
  padding: 18px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
}

.title {
  height: 16px;
}

.card-skeleton .path {
  width: 70%;
  height: 11px;
}

.buttons {
  display: flex;
  gap: 6px;
  margin-top: 4px;
}

.button {
  width: 34px;
  height: 34px;
  border-radius: var(--radius-sm);
}
</style>
