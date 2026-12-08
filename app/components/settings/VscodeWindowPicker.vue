<script setup lang="ts">
import { AppWindow, RefreshCcw } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import type { VscodeWindow } from '../../../shared/types/settings'
import { useSettings } from '../../composables/settings/useSettings'
import type { ChoiceOption } from '../../types/ui/choices'
import { errorMessage } from '../../utils/ui/errors'
import ChoiceCards from '../ui/ChoiceCards.vue'

const { settings, update } = useSettings()
const error = ref<string | null>(null)

const options: ChoiceOption<VscodeWindow>[] = [
  { value: 'new', label: 'New window', hint: 'Each project opens in its own window, like code -n', icon: AppWindow },
  { value: 'current', label: 'Current window', hint: 'Replaces the project in the last window, like code -r', icon: RefreshCcw },
]

const vscodeWindow = computed<VscodeWindow>({
  get: () => settings.value.vscodeWindow,
  set: (value) => {
    error.value = null
    update({ vscodeWindow: value }).catch((failure) => {
      error.value = errorMessage(failure)
    })
  },
})
</script>

<template>
  <div class="picker">
    <ChoiceCards v-model="vscodeWindow" name="vscode-window" legend="VS Code window" :options="options">
      <template #preview="{ value }">
        <span class="window-preview" :class="value">
          <span class="window back" />
          <span class="window front"><span class="bar" /><span class="code" /><span class="code short" /></span>
        </span>
      </template>
    </ChoiceCards>
    <p v-if="error" class="banner banner-danger" role="alert">{{ error }}</p>
  </div>
</template>

<style scoped>
.picker {
  display: grid;
  gap: 14px;
}

.window-preview {
  position: relative;
  display: block;
  height: 100%;
  background: var(--color-surface-muted);
}

.window {
  position: absolute;
  width: 62%;
  height: 58%;
  border: 1px solid var(--color-border-strong);
  border-radius: 6px;
  background: var(--color-surface);
}

.back {
  top: 14px;
  left: 14px;
}

.front {
  top: 30px;
  left: 54px;
  display: grid;
  align-content: start;
  gap: 5px;
  padding: 0 0 6px;
  overflow: hidden;
  border-color: var(--color-accent);
  box-shadow: var(--shadow-card);
}

.current .back {
  display: none;
}

.current .front {
  top: 20px;
  left: 50%;
  translate: -50% 0;
}

.bar {
  height: 9px;
  background: var(--color-accent);
  opacity: 0.85;
}

.code {
  width: 70%;
  height: 4px;
  margin-left: 8px;
  border-radius: 2px;
  background: var(--color-border-strong);
}

.code.short {
  width: 45%;
}
</style>
