<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import CommandPalette from '../components/CommandPalette.vue'
import LaunchToast from '../components/LaunchToast.vue'

const { projects } = useProjects()
const { open } = useLauncher()
const palette = useCommandPalette()

function onKeydown(event: KeyboardEvent): void {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    palette.toggle()
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <div class="shell">
    <AppSidebar />
    <main class="panel">
      <slot />
    </main>
    <CommandPalette :open="palette.isOpen.value" :projects="projects" @close="palette.close" @launch="open" />
    <LaunchToast />
  </div>
</template>

<style scoped>
.shell {
  display: grid;
  grid-template-columns: 264px minmax(0, 1fr);
  gap: 12px;
  min-height: 100vh;
  padding: 12px;
}

.panel {
  min-width: 0;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  background: var(--color-surface);
  box-shadow: var(--shadow-card);
}
</style>
