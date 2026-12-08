<script setup lang="ts">
import { RotateCcw, Square } from 'lucide-vue-next'
import { computed } from 'vue'
import type { RuntimeContainer, RuntimeGroup } from '../../../../shared/types/runtime'
import { VscodeIcon } from '../../../utils/project/brand-icons'
import { linkIconComponent } from '../../../utils/project/details/link-icons'
import { displayPath, projectPagePath } from '../../../utils/project/projects'
import { canStop, containerTone, groupTone, portLabel, portUrl, RUNTIME_KIND_LABELS, upCount } from '../../../utils/workspace/runtime'
import GroupToggle from '../../ui/GroupToggle.vue'

const props = withDefaults(defineProps<{
  group: RuntimeGroup
  projectName: string | null
  collapsed?: boolean
}>(), {
  collapsed: false,
})

const emit = defineEmits<{
  'toggle': [key: string]
  'relaunch': [group: RuntimeGroup]
  'stop': [group: RuntimeGroup]
  'stop-container': [group: RuntimeGroup, container: RuntimeContainer]
}>()

const tone = computed(() => groupTone(props.group))
const kindIcon = computed(() => (props.group.kind === 'devcontainer' ? VscodeIcon : linkIconComponent('docker')))

function onHeadClick(event: MouseEvent): void {
  if (!(event.target instanceof Element && event.target.closest('a, button'))) {
    emit('toggle', props.group.key)
  }
}
</script>

<template>
  <article class="card runtime-group" :class="[tone, { collapsed }]" data-testid="runtime-group">
    <header class="group-head" @click="onHeadClick">
      <GroupToggle :name="group.name" :expanded="!collapsed" @toggle="emit('toggle', group.key)" />
      <span class="kind-icon" :title="RUNTIME_KIND_LABELS[group.kind]">
        <component :is="kindIcon" :size="18" />
      </span>
      <div class="group-title">
        <h3 class="group-name">{{ group.name }}</h3>
        <p class="group-meta">
          <span>{{ RUNTIME_KIND_LABELS[group.kind] }}</span>
          <NuxtLink v-if="group.projectId && projectName" :to="projectPagePath(group.projectId)" class="project-link" data-testid="runtime-project">
            {{ projectName }}
          </NuxtLink>
          <span v-if="group.folder" class="folder mono" :title="group.folder">{{ displayPath(group.folder) }}</span>
        </p>
      </div>
      <span class="state" :class="tone" data-testid="runtime-state">
        <span class="state-dot" />
        {{ group.running ? upCount(group) : 'Stopped' }}
      </span>
      <span v-if="group.self" class="tag" title="Hangar runs in this stack, so it cannot stop it">Hangar</span>
      <button v-if="canStop(group)" type="button" class="btn btn-small" data-testid="stop-group" @click="emit('stop', group)">
        <Square :size="13" />
        Stop
      </button>
      <button v-if="group.relaunchable" type="button" class="btn btn-small" data-testid="relaunch" @click="emit('relaunch', group)">
        <RotateCcw :size="14" />
        {{ group.kind === 'devcontainer' ? 'Reopen in VS Code' : 'Relaunch' }}
      </button>
    </header>

    <ul v-if="!collapsed" class="containers pop" data-testid="runtime-containers">
      <li v-for="container in group.containers" :key="container.id" class="container" data-testid="runtime-container">
        <span class="state-dot" :class="containerTone(container)" :title="container.state" />
        <span class="container-name">{{ container.service ?? container.name }}</span>
        <span class="image mono" :title="container.image">{{ container.image }}</span>
        <span class="status">{{ container.status }}</span>
        <span class="ports">
          <template v-for="port in container.ports" :key="`${port.publicPort}/${port.protocol}`">
            <a
              v-if="group.running && portUrl(port)"
              :href="portUrl(port) ?? undefined"
              target="_blank"
              rel="noopener noreferrer"
              class="port mono"
              :title="`Open localhost:${port.publicPort}`"
            >{{ portLabel(port) }}</a>
            <span v-else class="port mono">{{ portLabel(port) }}</span>
          </template>
        </span>
        <button
          v-if="canStop(group, container)"
          type="button"
          class="icon-btn stop"
          :aria-label="`Stop ${container.service ?? container.name}`"
          title="Stop this container"
          data-testid="stop-container"
          @click="emit('stop-container', group, container)"
        >
          <Square :size="12" />
        </button>
        <span v-else class="stop-spacer" />
      </li>
    </ul>
  </article>
</template>

<style scoped>
.runtime-group {
  display: grid;
  gap: 14px;
  padding: 18px 20px;
  transition: border-color var(--duration-fast) ease, box-shadow var(--duration-base) ease;
}

.runtime-group:hover {
  border-color: var(--color-border-strong);
  box-shadow: var(--shadow-card);
}

.group-head {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  cursor: pointer;
  user-select: none;
}

.kind-icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 1px solid var(--color-border);
  border-radius: 10px;
  background: var(--color-surface-hover);
  color: var(--color-text);
}

.group-title {
  display: grid;
  flex: 1 1 0;
  gap: 2px;
  min-width: 0;
}

.group-name {
  overflow: hidden;
  font-size: 15px;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.group-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  color: var(--color-text-subtle);
  font-size: 12.5px;
}

.group-meta > * + *::before {
  display: inline-block;
  margin-right: 8px;
  color: var(--color-border-strong);
  content: "·";
}

.project-link {
  flex: none;
  color: var(--color-text-muted);
  font-weight: 500;
}

.project-link:hover {
  color: var(--color-accent);
}

.folder {
  overflow: hidden;
  font-size: 11.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.state {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 6px;
  height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  background: var(--color-surface-hover);
  color: var(--color-text-muted);
  font-size: 12px;
  font-weight: 500;
}

.state.up {
  background: color-mix(in srgb, var(--color-success) 12%, transparent);
  color: var(--color-success);
}

.state.warn {
  background: color-mix(in srgb, var(--color-warning) 14%, transparent);
  color: var(--color-warning);
}

.state-dot {
  flex: none;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--color-text-subtle);
}

.state.up .state-dot,
.state-dot.up {
  background: var(--color-success);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-success) 22%, transparent);
  animation: pulse 2.4s var(--ease-out) infinite;
}

.state.warn .state-dot,
.state-dot.warn {
  background: var(--color-warning);
}

.btn-small {
  flex: none;
  height: 32px;
  padding: 0 12px;
  font-size: 13px;
}

.containers {
  display: grid;
  margin: 0;
  padding: 0;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  list-style: none;
}

.container {
  display: grid;
  grid-template-columns: 7px minmax(0, 1fr) minmax(0, 1.3fr) minmax(0, 1fr) 160px 26px;
  gap: 12px;
  align-items: center;
  min-height: 40px;
  padding: 6px 12px;
  font-size: 13px;
}

.container + .container {
  border-top: 1px solid var(--color-border);
}

.container-name {
  overflow: hidden;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.image,
.status {
  overflow: hidden;
  color: var(--color-text-subtle);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.image {
  font-size: 11.5px;
}

.status {
  font-size: 12.5px;
}

.ports {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 4px;
}

.port {
  padding: 2px 7px;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  color: var(--color-text-muted);
  font-size: 11px;
  text-decoration: none;
  white-space: nowrap;
}

.icon-btn.stop {
  width: 26px;
  height: 26px;
  opacity: 0;
  transition: opacity var(--duration-fast) ease;
}

.container:hover .icon-btn.stop,
.icon-btn.stop:focus-visible {
  opacity: 1;
}

.icon-btn.stop:hover {
  color: var(--color-danger);
}

a.port:hover {
  border-color: var(--color-accent-border);
  color: var(--color-accent);
}

@keyframes pulse {
  50% {
    box-shadow: 0 0 0 5px color-mix(in srgb, var(--color-success) 0%, transparent);
  }
}

@media (width <= 900px) {
  .container {
    grid-template-columns: 7px minmax(0, 1fr) 120px 26px;
  }

  .image,
  .status {
    display: none;
  }
}
</style>
