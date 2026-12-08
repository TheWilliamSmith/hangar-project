<script setup lang="ts">
import { Check, Pipette } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import { useAccent } from '../../composables/settings/useAccent'
import type { AccentPalette } from '../../types/settings/accent'
import { ACCENT_PRESETS, accentPalette, isAccent, isAccentPreset, type Accent, type AccentPreset } from '../../utils/settings/accent'
import { withViewTransition } from '../../utils/ui/motion'

const CUSTOM_FALLBACK = '#7c5cff'

const accent = useAccent()

const presets = (Object.keys(ACCENT_PRESETS) as AccentPreset[]).map(id => ({
  id,
  label: ACCENT_PRESETS[id].label,
  palette: accentPalette(id),
}))
const custom = computed(() => (isAccentPreset(accent.value) ? null : accent.value))
const customValue = ref<string>(custom.value ?? CUSTOM_FALLBACK)
const customPalette = computed(() => accentPalette(customValue.value as Accent))

function choose(value: AccentPreset): void {
  withViewTransition(() => {
    accent.value = value
  })
}

function pickCustom(event: Event): void {
  const value = (event.target as HTMLInputElement).value.toLowerCase()
  if (isAccent(value)) {
    customValue.value = value
    accent.value = value
  }
}

function swatchStyle(palette: AccentPalette): Record<string, string> {
  return {
    '--swatch-light': palette.light,
    '--swatch-dark': palette.dark,
    '--swatch-ink-light': palette.onLight,
    '--swatch-ink-dark': palette.onDark,
  }
}
</script>

<template>
  <div class="accent-picker">
    <fieldset class="swatches">
      <legend class="sr-only">Accent color</legend>
      <label
        v-for="preset in presets"
        :key="preset.id"
        class="swatch"
        :class="{ selected: accent === preset.id }"
        :style="swatchStyle(preset.palette)"
        data-testid="accent-preset"
      >
        <input type="radio" name="accent" class="sr-only" :value="preset.id" :checked="accent === preset.id" @change="choose(preset.id)">
        <span class="dot">
          <Check v-if="accent === preset.id" :size="15" :stroke-width="2.5" />
        </span>
        <span class="swatch-label">{{ preset.label }}</span>
      </label>
      <label class="swatch custom" :class="{ selected: custom !== null }" :style="swatchStyle(customPalette)" data-testid="accent-custom">
        <input
          type="color"
          class="color-input"
          :value="customValue"
          aria-label="Custom accent color"
          @input="pickCustom"
          @change="pickCustom"
        >
        <span class="dot">
          <Check v-if="custom !== null" :size="15" :stroke-width="2.5" />
          <Pipette v-else :size="14" />
        </span>
        <span class="swatch-label mono">{{ custom ? custom.toUpperCase() : 'Custom' }}</span>
      </label>
    </fieldset>

    <div class="preview" aria-hidden="true">
      <span class="preview-label mono-label">Preview</span>
      <span class="preview-nav">
        <span class="preview-bar" />
        Running
      </span>
      <span class="preview-link">View details</span>
      <span class="preview-badge">3 active</span>
      <span class="preview-switch"><span /></span>
      <span class="preview-logo">H</span>
    </div>
  </div>
</template>

<style scoped>
.accent-picker {
  display: grid;
  gap: 16px;
}

.swatches {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
  gap: 8px;
  margin: 0;
  padding: 0;
  border: 0;
}

.swatch {
  position: relative;
  display: grid;
  justify-items: center;
  gap: 8px;
  padding: 14px 8px 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  cursor: pointer;
  transition: border-color var(--duration-fast) ease, box-shadow var(--duration-base) ease, translate var(--duration-fast) var(--ease-out);
}

.swatch:hover {
  border-color: var(--color-border-strong);
  translate: 0 -1px;
}

.swatch.selected {
  border-color: light-dark(var(--swatch-light), var(--swatch-dark));
  box-shadow: 0 0 0 3px color-mix(in oklab, light-dark(var(--swatch-light), var(--swatch-dark)) 22%, transparent);
}

.swatch:has(input:focus-visible) {
  outline: 2px solid light-dark(var(--swatch-light), var(--swatch-dark));
  outline-offset: 2px;
}

.dot {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: light-dark(var(--swatch-light), var(--swatch-dark));
  color: light-dark(var(--swatch-ink-light), var(--swatch-ink-dark));
  transition: scale var(--duration-fast) var(--ease-spring);
}

.swatch.selected .dot {
  scale: 1.08;
}

.custom .dot {
  background:
    conic-gradient(from 90deg, #f43f5e, #f59e0b, #22c55e, #06b6d4, #6366f1, #d946ef, #f43f5e);
  color: #ffffff;
}

.custom.selected .dot {
  background: light-dark(var(--swatch-light), var(--swatch-dark));
  color: light-dark(var(--swatch-ink-light), var(--swatch-ink-dark));
}

.swatch-label {
  color: var(--color-text-muted);
  font-size: 12.5px;
  font-weight: 500;
}

.swatch.selected .swatch-label {
  color: var(--color-text);
}

.color-input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

.preview {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-sm);
}

.preview-label {
  margin-right: 4px;
}

.preview-nav {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 30px;
  padding: 0 12px 0 10px;
  border-radius: 8px;
  background: var(--color-surface-hover);
  color: var(--color-accent);
  font-size: 13px;
  font-weight: 500;
}

.preview-bar {
  width: 3px;
  height: 14px;
  border-radius: 2px;
  background: var(--color-accent);
}

.preview-link {
  color: var(--color-accent);
  font-size: 13px;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.preview-badge {
  padding: 3px 9px;
  border: 1px solid var(--color-accent-border);
  border-radius: 999px;
  background: var(--color-accent-soft);
  color: var(--color-accent-strong);
  font-size: 12px;
  font-weight: 500;
}

.preview-switch {
  display: inline-flex;
  justify-content: flex-end;
  width: 30px;
  height: 18px;
  padding: 2px;
  border-radius: 999px;
  background: var(--color-accent);
}

.preview-switch span {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--color-on-accent);
}

.preview-logo {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 8px;
  background: var(--color-accent);
  color: var(--color-on-accent);
  font-size: 13px;
  font-weight: 700;
}
</style>
