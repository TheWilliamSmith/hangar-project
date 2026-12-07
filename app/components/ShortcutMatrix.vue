<script setup lang="ts">
import { ref } from 'vue'
import { SHORTCUT_PLACES, SHORTCUTS, type Shortcut, type ShortcutPlace } from '../../shared/types/settings'
import { errorMessage } from '../utils/projects'
import { PLACE_LABELS, SHORTCUT_LABELS, toggleShortcut } from '../utils/shortcuts'
import ShortcutIcon from './ShortcutIcon.vue'

const { settings, update } = useSettings()
const error = ref<string | null>(null)

function isEnabled(place: ShortcutPlace, shortcut: Shortcut): boolean {
  return settings.value.shortcuts[place].includes(shortcut)
}

function onChange(place: ShortcutPlace, shortcut: Shortcut, event: Event): void {
  const enabled = (event.target as HTMLInputElement).checked
  error.value = null
  update({ shortcuts: { [place]: toggleShortcut(settings.value.shortcuts[place], shortcut, enabled) } }).catch((failure) => {
    error.value = errorMessage(failure)
  })
}
</script>

<template>
  <div class="matrix-wrap">
    <table class="matrix">
      <thead>
        <tr>
          <th class="mono-label">Shortcut</th>
          <th v-for="place in SHORTCUT_PLACES" :key="place" class="place" scope="col">
            <span class="place-label">{{ PLACE_LABELS[place].label }}</span>
            <span class="place-hint">{{ PLACE_LABELS[place].hint }}</span>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="shortcut in SHORTCUTS" :key="shortcut" data-testid="shortcut-row">
          <th scope="row" class="shortcut">
            <span class="shortcut-label">
              <ShortcutIcon :shortcut="shortcut" />
              {{ SHORTCUT_LABELS[shortcut] }}
            </span>
          </th>
          <td v-for="place in SHORTCUT_PLACES" :key="place" class="cell">
            <label class="switch">
              <input
                type="checkbox"
                :checked="isEnabled(place, shortcut)"
                :aria-label="`Show ${SHORTCUT_LABELS[shortcut]} in ${PLACE_LABELS[place].label}`"
                :data-place="place"
                :data-shortcut="shortcut"
                @change="onChange(place, shortcut, $event)"
              >
              <span class="track" aria-hidden="true" />
            </label>
          </td>
        </tr>
      </tbody>
    </table>
    <p class="note">The ☰ menu always lists every action. The remote repository shortcut only shows for projects with a git remote.</p>
    <p v-if="error" class="banner banner-danger" role="alert">{{ error }}</p>
  </div>
</template>

<style scoped>
.matrix-wrap {
  display: grid;
  gap: 14px;
}

.matrix {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  padding: 12px 10px;
  border-bottom: 1px solid var(--color-border);
  text-align: left;
}

.place {
  vertical-align: bottom;
}

.place-label {
  display: block;
  font-weight: 600;
}

.place-hint {
  display: block;
  color: var(--color-text-muted);
  font-size: 12px;
  font-weight: 400;
}

.shortcut {
  font-weight: 500;
}

.shortcut-label {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.switch {
  position: relative;
  display: inline-flex;
  cursor: pointer;
}

.switch input {
  position: absolute;
  inset: 0;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}

.track {
  position: relative;
  width: 34px;
  height: 20px;
  border-radius: 999px;
  background: var(--color-border-strong);
  transition: background 0.15s ease;
}

.track::after {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 2px rgb(0 0 0 / 20%);
  content: "";
  transition: translate 0.15s ease;
}

.switch input:checked + .track {
  background: var(--color-accent);
}

.switch input:checked + .track::after {
  translate: 14px 0;
}

.switch input:focus-visible + .track {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}

.note {
  color: var(--color-text-muted);
  font-size: 12.5px;
}
</style>
