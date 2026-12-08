<script setup lang="ts">
defineProps<{
  pinned: number
  recent: number
  focus: 'pinned' | 'recent'
}>()
</script>

<template>
  <span class="sidebar-preview">
    <span class="rail">
      <span class="brand" />
      <span v-if="pinned" class="group" :class="{ focus: focus === 'pinned' }" data-testid="preview-pinned">
        <span class="title" />
        <span v-for="row in pinned" :key="row" class="row" />
      </span>
      <span v-if="recent" class="group" :class="{ focus: focus === 'recent' }" data-testid="preview-recent">
        <span class="title" />
        <span v-for="row in recent" :key="row" class="row" />
      </span>
    </span>
    <span class="page">
      <span class="line" />
      <span class="card" />
      <span class="card" />
    </span>
  </span>
</template>

<style scoped>
.sidebar-preview {
  display: flex;
  gap: 6px;
  height: 100%;
  padding: 8px;
  background: var(--color-surface-muted);
}

.rail {
  display: grid;
  align-content: start;
  gap: 5px;
  width: 44%;
}

.brand {
  width: 46%;
  height: 6px;
  border-radius: 3px;
  background: var(--color-text);
  opacity: 0.75;
}

.group {
  display: grid;
  gap: 2px;
  padding: 3px;
  border-radius: 4px;
}

.group.focus {
  background: var(--color-accent-soft);
  box-shadow: inset 0 0 0 1px var(--color-accent);
}

.title {
  width: 40%;
  height: 2px;
  margin-bottom: 1px;
  border-radius: 1px;
  background: var(--color-text-muted);
  opacity: 0.6;
}

.row {
  height: 3px;
  border-radius: 2px;
  background: var(--color-border-strong);
}

.focus .row {
  background: var(--color-accent);
  opacity: 0.75;
}

.focus .row:nth-child(odd) {
  width: 78%;
}

.page {
  display: grid;
  flex: 1;
  align-content: start;
  gap: 5px;
  padding: 7px;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  background: var(--color-surface);
}

.line {
  width: 50%;
  height: 4px;
  border-radius: 2px;
  background: var(--color-text);
  opacity: 0.7;
}

.card {
  height: 22px;
  border: 1px solid var(--color-border);
  border-radius: 4px;
  background: var(--color-surface-muted);
}
</style>
