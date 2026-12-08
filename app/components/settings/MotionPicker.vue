<script setup lang="ts">
import { Pause, Sparkles, Waves } from 'lucide-vue-next'
import { useAppearancePreferences } from '../../composables/settings/useAppearancePreferences'
import type { ChoiceOption } from '../../types/ui/choices'
import type { Motion } from '../../utils/settings/appearance'
import ChoiceCards from '../ui/ChoiceCards.vue'

const TRAILS: Record<Motion, number> = {
  full: 3,
  reduced: 1,
  off: 0,
}

const { motion } = useAppearancePreferences()

const options: ChoiceOption<Motion>[] = [
  { value: 'full', label: 'Full', hint: 'Every animation, unless macOS asks to reduce motion', icon: Sparkles },
  { value: 'reduced', label: 'Reduced', hint: 'No entrance animations, hover effects stay', icon: Waves },
  { value: 'off', label: 'Off', hint: 'Everything changes instantly', icon: Pause },
]
</script>

<template>
  <ChoiceCards v-model="motion" name="motion" legend="Animations" :options="options">
    <template #preview="{ value }">
      <span class="motion-preview">
        <span v-for="trail in TRAILS[value]" :key="trail" class="card ghost" :style="{ '--step': trail }" />
        <span class="card">
          <span class="line" />
          <span class="line short" />
        </span>
      </span>
    </template>
  </ChoiceCards>
</template>

<style scoped>
.motion-preview {
  position: relative;
  display: block;
  height: 100%;
  background: var(--color-surface-muted);
}

.card {
  position: absolute;
  top: 26px;
  left: 50%;
  display: grid;
  align-content: center;
  gap: 5px;
  width: 58%;
  height: 44px;
  padding: 0 10px;
  border: 1px solid var(--color-accent-border);
  border-radius: 6px;
  background: var(--color-surface);
  translate: -50% 0;
}

.ghost {
  border-color: var(--color-accent);
  background: var(--color-accent-soft);
  opacity: calc(0.5 - var(--step) * 0.12);
  translate: -50% calc(var(--step) * 9px);
}

.line {
  width: 70%;
  height: 4px;
  border-radius: 2px;
  background: var(--color-border-strong);
}

.line.short {
  width: 40%;
}
</style>
