<script setup lang="ts">
withDefaults(defineProps<{
  count?: number
}>(), {
  count: 3,
})

const FILE_WIDTHS = ['62%', '48%', '71%', '39%']
</script>

<template>
  <div class="skeleton-changes" aria-busy="true" aria-label="Reading repositories" data-testid="skeleton">
    <article v-for="index in count" :key="index" class="card skeleton-card rise" :style="{ '--i': index }">
      <header class="head">
        <span class="skeleton icon" />
        <span class="skeleton name" />
        <span class="skeleton branch" />
      </header>
      <div class="files">
        <span v-for="(width, line) in FILE_WIDTHS.slice(0, 2 + (index % 3))" :key="line" class="file">
          <span class="skeleton letter" />
          <span class="skeleton" :style="{ width }" />
        </span>
      </div>
    </article>
  </div>
</template>

<style scoped>
.skeleton-changes {
  display: grid;
  gap: 12px;
}

.skeleton-card {
  display: grid;
  gap: 16px;
  padding: 18px 20px;
}

.head {
  display: flex;
  align-items: center;
  gap: 10px;
}

.icon {
  width: 18px;
  height: 18px;
  border-radius: 5px;
}

.name {
  width: 140px;
  height: 15px;
}

.branch {
  width: 72px;
  height: 20px;
  border-radius: 999px;
}

.files {
  display: grid;
  gap: 10px;
}

.file {
  display: flex;
  align-items: center;
  gap: 10px;
}

.file .skeleton {
  height: 11px;
}

.letter {
  width: 14px;
  flex: none;
}
</style>
