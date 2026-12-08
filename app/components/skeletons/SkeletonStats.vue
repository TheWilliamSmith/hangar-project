<template>
  <div class="skeleton-stats" aria-busy="true" aria-label="Loading stats" data-testid="stats-skeleton">
    <section class="tiles">
      <div v-for="index in 4" :key="index" class="card tile rise" :style="{ '--i': index }">
        <span class="skeleton" style="width: 40%; height: 11px" />
        <span class="skeleton" style="width: 55%; height: 28px" />
        <span class="skeleton" style="width: 70%; height: 12px" />
      </div>
    </section>
    <section class="blocks">
      <div class="card block rise" style="--i: 5"><span class="skeleton fill" /></div>
      <div class="card block rise" style="--i: 6"><span class="skeleton fill" /></div>
    </section>
  </div>
</template>

<style scoped>
.skeleton-stats {
  display: grid;
  gap: 20px;
}

.tiles {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.tile {
  display: grid;
  gap: 12px;
  padding: 18px 20px;
}

.blocks {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(280px, 1fr);
  gap: 20px;
}

.block {
  height: 320px;
  padding: 22px 24px;
}

.fill {
  height: 100%;
}

@media (width <= 1200px) {
  .tiles {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .blocks {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
