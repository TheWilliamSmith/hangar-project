<script setup lang="ts">
import { Monitor, Moon, Sun } from 'lucide-vue-next'
import { computed } from 'vue'
import { useTheme } from '../../composables/settings/useTheme'
import type { ChoiceOption } from '../../types/ui/choices'
import type { Theme } from '../../utils/settings/theme'
import { withViewTransition } from '../../utils/ui/motion'
import ChoiceCards from '../ui/ChoiceCards.vue'

const theme = useTheme()

const selected = computed<Theme>({
  get: () => theme.value,
  set: value => withViewTransition(() => {
    theme.value = value
    document.documentElement.dataset.theme = value
  }),
})

const options: ChoiceOption<Theme>[] = [
  { value: 'system', label: 'System', hint: 'Follows macOS appearance', icon: Monitor },
  { value: 'light', label: 'Light', hint: 'Always light', icon: Sun },
  { value: 'dark', label: 'Dark', hint: 'Always dark', icon: Moon },
]
</script>

<template>
  <ChoiceCards v-model="selected" name="theme" legend="Theme" :options="options">
    <template #preview="{ value }">
      <span class="theme-preview" :class="value">
        <span class="rail" />
        <span class="content">
          <span class="line strong" />
          <span class="line" />
          <span class="block" />
        </span>
      </span>
    </template>
  </ChoiceCards>
</template>

<style scoped>
.theme-preview {
  --canvas: #efeff0;
  --surface: #ffffff;
  --ink: #17171a;
  --soft: #d9d9dd;
  display: flex;
  gap: 6px;
  height: 100%;
  padding: 10px;
  background: var(--canvas);
}

.theme-preview.dark {
  --canvas: #0c0c0e;
  --surface: #151518;
  --ink: #ececef;
  --soft: #35353d;
}

.theme-preview.system {
  background: linear-gradient(135deg, #efeff0 50%, #0c0c0e 50%);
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
</style>
