<script setup lang="ts">
import { Monitor, Moon, Sun } from 'lucide-vue-next'
import type { Component } from 'vue'
import type { Theme } from '../utils/theme'

const theme = useTheme()

const options: { value: Theme, label: string, hint: string, icon: Component }[] = [
  { value: 'system', label: 'System', hint: 'Follows macOS appearance', icon: Monitor },
  { value: 'light', label: 'Light', hint: 'Always light', icon: Sun },
  { value: 'dark', label: 'Dark', hint: 'Always dark', icon: Moon },
]
</script>

<template>
  <fieldset class="theme-picker">
    <legend class="sr-only">Theme</legend>
    <label v-for="option in options" :key="option.value" class="option" :class="{ selected: theme === option.value }">
      <input v-model="theme" type="radio" name="theme" class="sr-only" :value="option.value">
      <span class="preview" :class="option.value" aria-hidden="true">
        <span class="window">
          <span class="rail" />
          <span class="content">
            <span class="line strong" />
            <span class="line" />
            <span class="block" />
          </span>
        </span>
      </span>
      <span class="caption">
        <component :is="option.icon" :size="15" />
        <span class="label">{{ option.label }}</span>
      </span>
      <span class="hint">{{ option.hint }}</span>
    </label>
  </fieldset>
</template>

<style scoped>
.theme-picker {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 200px));
  gap: 14px;
  margin: 0;
  padding: 0;
  border: 0;
}

.option {
  display: grid;
  gap: 6px;
  padding: 8px 8px 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  cursor: pointer;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.option:hover {
  border-color: var(--color-border-strong);
}

.option.selected {
  border-color: var(--color-accent);
  box-shadow: 0 0 0 3px var(--color-accent-soft);
}

.option:has(:focus-visible) {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.preview {
  display: block;
  height: 96px;
  overflow: hidden;
  border-radius: var(--radius-sm);
  --canvas: #efeff0;
  --surface: #ffffff;
  --ink: #17171a;
  --soft: #d9d9dd;
}

.preview.dark {
  --canvas: #0c0c0e;
  --surface: #151518;
  --ink: #ececef;
  --soft: #35353d;
}

.preview.system {
  background: linear-gradient(135deg, #efeff0 50%, #0c0c0e 50%);
}

.window {
  display: flex;
  gap: 6px;
  height: 100%;
  padding: 10px;
  background: var(--canvas);
}

.system .window {
  background: transparent;
}

.rail {
  width: 18px;
  border-radius: 4px;
  background: var(--soft);
  opacity: 0.7;
}

.content {
  display: grid;
  flex: 1;
  align-content: start;
  gap: 6px;
  padding: 8px;
  border-radius: 6px;
  background: var(--surface);
}

.system .content {
  background: linear-gradient(135deg, #ffffff 50%, #151518 50%);
}

.line {
  width: 70%;
  height: 5px;
  border-radius: 3px;
  background: var(--soft);
}

.line.strong {
  width: 45%;
  background: var(--ink);
}

.system .line,
.system .line.strong {
  background: #8c8c96;
}

.block {
  height: 22px;
  margin-top: 4px;
  border-radius: 4px;
  background: var(--color-accent);
  opacity: 0.85;
}

.caption {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 4px 4px 0;
  font-weight: 550;
}

.hint {
  padding: 0 4px;
  color: var(--color-text-muted);
  font-size: 12.5px;
}
</style>
