<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue'
import AppSidebar from '../components/layout/AppSidebar.vue'
import CommandPalette from '../components/layout/CommandPalette.vue'
import LaunchToast from '../components/layout/LaunchToast.vue'
import { useCommandPalette } from '../composables/layout/useCommandPalette'
import { useSidebar } from '../composables/layout/useSidebar'
import { useLauncher } from '../composables/project/useLauncher'
import { useProjects } from '../composables/project/useProjects'

const { activeProjects } = useProjects()
const { open } = useLauncher()
const palette = useCommandPalette()
const sidebar = useSidebar()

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
  <div class="shell" :class="{ compact: sidebar.compact.value }">
    <AppSidebar :compact="sidebar.compact.value" @toggle="sidebar.toggle" />
    <main class="panel">
      <slot />
    </main>
    <CommandPalette :open="palette.isOpen.value" :projects="activeProjects" @close="palette.close" @launch="open" />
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
  transition: grid-template-columns 0.2s ease;
}

.shell.compact {
  grid-template-columns: 60px minmax(0, 1fr);
}

.panel {
  min-width: 0;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  background: var(--color-surface);
  box-shadow: var(--shadow-card);
}
</style>
