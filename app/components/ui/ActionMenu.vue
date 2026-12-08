<script setup lang="ts">
import { Menu } from 'lucide-vue-next'
import { onBeforeUnmount, ref, watch } from 'vue'
import type { ActionMenuItem } from '../../types/ui/action-menu'

withDefaults(defineProps<{
  label: string
  items: ActionMenuItem[]
  align?: 'start' | 'end'
}>(), {
  align: 'end',
})

const emit = defineEmits<{
  select: [key: string]
}>()

const MENU_ROOM = 260

const open = ref(false)
const upward = ref(false)
const root = ref<HTMLElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)

function close(): void {
  open.value = false
}

function onPointerDown(event: MouseEvent): void {
  if (root.value && !root.value.contains(event.target as Node)) {
    close()
  }
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    close()
    trigger.value?.focus()
  }
}

function toggle(): void {
  const bounds = trigger.value?.getBoundingClientRect()
  upward.value = bounds !== undefined && window.innerHeight - bounds.bottom < MENU_ROOM && bounds.top > MENU_ROOM
  open.value = !open.value
}

function select(key: string): void {
  close()
  emit('select', key)
}

watch(open, (value) => {
  if (value) {
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeydown)
  }
  else {
    document.removeEventListener('mousedown', onPointerDown)
    document.removeEventListener('keydown', onKeydown)
  }
})

onBeforeUnmount(close)
</script>

<template>
  <div ref="root" class="menu">
    <button
      ref="trigger"
      type="button"
      class="icon-btn"
      :class="{ active: open }"
      :aria-label="label"
      aria-haspopup="menu"
      :aria-expanded="open"
      @click="toggle"
    >
      <Menu :size="16" />
    </button>
    <ul v-if="open" class="menu-list" :class="[align, { upward }]" role="menu">
      <li v-for="item in items" :key="item.key" role="none" :class="{ divider: item.divider }">
        <button
          type="button"
          role="menuitem"
          class="menu-item"
          :class="{ danger: item.danger }"
          :data-key="item.key"
          @click="select(item.key)"
        >
          <component :is="item.icon" :size="15" />
          {{ item.label }}
        </button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.menu {
  position: relative;
  display: inline-flex;
}

.icon-btn.active {
  border-color: var(--color-border);
  background: var(--color-surface);
  color: var(--color-text);
}

.menu-list {
  position: absolute;
  transform-origin: top right;
  animation: menu-in var(--duration-base) var(--ease-out) backwards;
  top: calc(100% + 6px);
  right: 0;
  z-index: 20;
  display: grid;
  gap: 2px;
  min-width: 200px;
  margin: 0;
  padding: 6px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  box-shadow: var(--shadow-dialog);
  list-style: none;
}

.menu-list.start {
  right: auto;
  left: 0;
  transform-origin: top left;
}

.menu-list.upward {
  top: auto;
  bottom: calc(100% + 6px);
  transform-origin: bottom right;
}

.menu-list.upward.start {
  transform-origin: bottom left;
}

@keyframes menu-in {
  from {
    opacity: 0;
    scale: 0.94;
    translate: 0 -4px;
  }
}

.divider {
  margin-top: 4px;
  padding-top: 4px;
  border-top: 1px solid var(--color-border);
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  height: 34px;
  padding: 0 10px;
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  text-align: left;
  cursor: pointer;
}

.menu-item:hover,
.menu-item:focus-visible {
  background: var(--color-surface-hover);
  outline: none;
}

.menu-item.danger {
  color: var(--color-danger);
}

.menu-item.danger:hover,
.menu-item.danger:focus-visible {
  background: var(--color-danger-soft);
}
</style>
