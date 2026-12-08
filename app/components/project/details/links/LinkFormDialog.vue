<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { projectLinkSchema } from '../../../../../shared/schemas/links'
import type { LinkIcon, ProjectLink } from '../../../../../shared/types/links'
import { LinkIconView, linkIconLabel } from '../../../../utils/project/details/link-icons'
import { defaultLinkLabel, suggestLinkIcon } from '../../../../utils/project/details/links'
import AppDialog from '../../../ui/AppDialog.vue'
import IconPicker from './IconPicker.vue'

type Field = 'url' | 'label' | 'icon'

const props = defineProps<{
  open: boolean
  link: ProjectLink | null
  pending: boolean
  error: string | null
}>()

const emit = defineEmits<{
  close: []
  submit: [link: ProjectLink]
}>()

const form = reactive<{ url: string, label: string, icon: LinkIcon }>({ url: '', label: '', icon: 'link' })
const iconChosen = ref(false)
const fieldErrors = ref<Partial<Record<Field, string>>>({})

const editing = computed(() => props.link !== null)
const labelPlaceholder = computed(() => defaultLinkLabel(form.url, form.icon) || 'Staging, Linear board, Figma mockups…')

watch(
  () => props.open,
  (open) => {
    if (!open) {
      return
    }
    form.url = props.link?.url ?? ''
    form.label = props.link?.label ?? ''
    form.icon = props.link?.icon ?? 'link'
    iconChosen.value = editing.value
    fieldErrors.value = {}
  },
  { immediate: true },
)

function onUrlInput(): void {
  if (!iconChosen.value) {
    form.icon = suggestLinkIcon(form.url) ?? 'link'
  }
}

function submit(): void {
  const result = projectLinkSchema.safeParse({
    url: form.url,
    label: form.label.trim() || defaultLinkLabel(form.url, form.icon),
    icon: form.icon,
  })
  if (!result.success) {
    const errors: Partial<Record<Field, string>> = {}
    for (const issue of result.error.issues) {
      errors[String(issue.path[0]) as Field] ??= issue.message
    }
    fieldErrors.value = errors
    return
  }
  fieldErrors.value = {}
  emit('submit', result.data)
}
</script>

<template>
  <AppDialog
    :open="open"
    :title="editing ? 'Edit link' : 'Add link'"
    description="Any web page tied to this project: local server, environments, tickets, designs, dashboards."
    @close="emit('close')"
  >
    <form class="form" novalidate @submit.prevent="submit">
      <label class="field">
        <span class="field-label">URL</span>
        <input
          v-model="form.url"
          name="url"
          type="url"
          class="input mono"
          :class="{ invalid: fieldErrors.url }"
          placeholder="https://linear.app/team/project/…"
          autocomplete="off"
          spellcheck="false"
          @input="onUrlInput"
        >
        <span v-if="fieldErrors.url" class="field-error">{{ fieldErrors.url }}</span>
        <span v-else class="field-hint">http:// or https:// only. The icon follows the URL until you pick one.</span>
      </label>

      <label class="field">
        <span class="field-label">Label</span>
        <input
          v-model="form.label"
          name="label"
          class="input"
          :class="{ invalid: fieldErrors.label }"
          :placeholder="labelPlaceholder"
          autocomplete="off"
        >
        <span v-if="fieldErrors.label" class="field-error">{{ fieldErrors.label }}</span>
        <span v-else class="field-hint">Leave empty to use the placeholder.</span>
      </label>

      <div class="field">
        <span class="field-label icon-label">
          Icon
          <span class="current" data-testid="current-icon">
            <LinkIconView :icon="form.icon" :size="14" />
            {{ linkIconLabel(form.icon) }}
          </span>
        </span>
        <IconPicker v-model="form.icon" @pick="iconChosen = true" />
        <span v-if="fieldErrors.icon" class="field-error">{{ fieldErrors.icon }}</span>
      </div>

      <p v-if="error" class="banner banner-danger" role="alert">{{ error }}</p>

      <footer class="footer">
        <button type="button" class="btn" @click="emit('close')">Cancel</button>
        <button type="submit" class="btn btn-primary" :disabled="pending">
          {{ editing ? 'Save link' : 'Add link' }}
        </button>
      </footer>
    </form>
  </AppDialog>
</template>

<style scoped>
.form {
  display: grid;
  gap: 18px;
  padding: 20px 24px 24px;
}

.icon-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.current {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--color-text-muted);
  font-size: 12.5px;
  font-weight: 400;
}

.footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 4px;
}
</style>
