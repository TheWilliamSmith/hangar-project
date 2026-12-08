<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { createProjectSchema, type CreateProjectInput } from '../../../../shared/schemas/project'
import type { Project } from '../../../../shared/types/project'
import type { GroupOption } from '../../../types/project/projects'
import { closestGroup } from '../../../utils/project/groups'
import { folderName, parseTagInput } from '../../../utils/project/projects'
import AppDialog from '../../ui/AppDialog.vue'
import GroupCombobox from './GroupCombobox.vue'

type Field = 'name' | 'path' | 'parentId' | 'tags'

const props = defineProps<{
  open: boolean
  project: Project | null
  groups: GroupOption[]
  pending: boolean
  error: string | null
}>()

const emit = defineEmits<{
  close: []
  submit: [input: CreateProjectInput]
}>()

const form = reactive({ name: '', path: '', parentId: '', tags: '', pinned: false })
const fieldErrors = ref<Partial<Record<Field, string>>>({})

const editing = computed(() => props.project !== null)
const suggestion = computed(() => (form.parentId ? null : closestGroup(props.groups, form.path)))

watch(
  () => props.open,
  (open) => {
    if (!open) {
      return
    }
    form.name = props.project?.name ?? ''
    form.path = props.project?.path ?? ''
    form.parentId = props.project?.parentId ?? ''
    form.tags = props.project?.tags.join(', ') ?? ''
    form.pinned = props.project?.pinned ?? false
    fieldErrors.value = {}
  },
  { immediate: true },
)

function fillName(): void {
  if (!form.name.trim() && form.path.trim()) {
    form.name = folderName(form.path.trim())
  }
}

function submit(): void {
  const result = createProjectSchema.safeParse({
    name: form.name,
    path: form.path,
    parentId: form.parentId || null,
    pinned: form.pinned,
    tags: parseTagInput(form.tags),
  })
  if (!result.success) {
    const errors: Partial<Record<Field, string>> = {}
    for (const issue of result.error.issues) {
      const field = String(issue.path[0]) as Field
      errors[field] ??= issue.message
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
    :title="editing ? 'Edit project' : 'New project'"
    :description="editing ? 'Update how this project appears in Hangar.' : 'Register a folder from your projects root.'"
    @close="emit('close')"
  >
    <form class="form" novalidate @submit.prevent="submit">
      <label class="field">
        <span class="field-label">Folder path</span>
        <input
          v-model="form.path"
          name="path"
          class="input mono"
          :class="{ invalid: fieldErrors.path }"
          placeholder="~/dev/my-project"
          autocomplete="off"
          spellcheck="false"
          @blur="fillName"
        >
        <span v-if="fieldErrors.path" class="field-error">{{ fieldErrors.path }}</span>
        <span v-else class="field-hint">Full path or ~/… inside your projects root.</span>
      </label>

      <label class="field">
        <span class="field-label">Name</span>
        <input
          v-model="form.name"
          name="name"
          class="input"
          :class="{ invalid: fieldErrors.name }"
          placeholder="my-project"
          autocomplete="off"
        >
        <span v-if="fieldErrors.name" class="field-error">{{ fieldErrors.name }}</span>
      </label>

      <div class="field">
        <span class="field-label">Group</span>
        <GroupCombobox v-model="form.parentId" :groups="groups" :folder="form.path" :invalid="Boolean(fieldErrors.parentId)" />
        <span v-if="fieldErrors.parentId" class="field-error">{{ fieldErrors.parentId }}</span>
        <span v-else-if="suggestion" class="field-hint">
          Its folder is inside {{ suggestion.name }}.
          <button type="button" class="suggest" data-testid="group-suggestion" @click="form.parentId = suggestion.id">Put it in {{ suggestion.name }}</button>
        </span>
        <span v-else class="field-hint">Any project can be a group. Its folder must contain this project folder.</span>
      </div>

      <label class="field">
        <span class="field-label">Tags</span>
        <input
          v-model="form.tags"
          name="tags"
          class="input"
          :class="{ invalid: fieldErrors.tags }"
          placeholder="nuxt, docker"
          autocomplete="off"
        >
        <span v-if="fieldErrors.tags" class="field-error">{{ fieldErrors.tags }}</span>
        <span v-else class="field-hint">Separate tags with commas.</span>
      </label>

      <label class="toggle">
        <input v-model="form.pinned" name="pinned" type="checkbox">
        <span>
          <span class="field-label">Pin this project</span>
          <span class="field-hint">Pinned projects stay at the top of the list.</span>
        </span>
      </label>

      <p v-if="error" class="banner banner-danger" role="alert">{{ error }}</p>

      <footer class="footer">
        <button type="button" class="btn" @click="emit('close')">Cancel</button>
        <button type="submit" class="btn btn-primary" :disabled="pending">
          {{ editing ? 'Save changes' : 'Add project' }}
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

.toggle {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface-muted);
  cursor: pointer;
}

.toggle > span {
  display: grid;
  gap: 2px;
}

.toggle input {
  margin-top: 3px;
  accent-color: var(--color-accent);
}

.suggest {
  margin-left: 4px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--color-accent);
  font: inherit;
  font-weight: 500;
  cursor: pointer;
}

.suggest:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 4px;
}
</style>
