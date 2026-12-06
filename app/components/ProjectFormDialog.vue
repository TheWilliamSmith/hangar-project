<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { createProjectSchema, type CreateProjectInput } from '../../shared/schemas/project'
import type { Project } from '../../shared/types/project'
import { folderName, parseTagInput } from '../utils/projects'
import AppDialog from './AppDialog.vue'

type Field = 'name' | 'path' | 'parentId' | 'tags'

const props = defineProps<{
  open: boolean
  project: Project | null
  groups: Project[]
  isGroup: boolean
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
const groupOptions = computed(() => props.groups.filter(group => group.id !== props.project?.id))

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
          placeholder="/Users/you/dev/my-project"
          autocomplete="off"
          spellcheck="false"
          @blur="fillName"
        >
        <span v-if="fieldErrors.path" class="field-error">{{ fieldErrors.path }}</span>
        <span v-else class="field-hint">Absolute path inside your projects root.</span>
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

      <label class="field">
        <span class="field-label">Group</span>
        <select v-model="form.parentId" name="parentId" class="input" :disabled="isGroup">
          <option value="">No group</option>
          <option v-for="group in groupOptions" :key="group.id" :value="group.id">
            {{ group.name }}
          </option>
        </select>
        <span v-if="fieldErrors.parentId" class="field-error">{{ fieldErrors.parentId }}</span>
        <span v-else-if="isGroup" class="field-hint">This project is a group, it cannot join another group.</span>
        <span v-else class="field-hint">The group folder must contain this project folder.</span>
      </label>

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

      <p v-if="error" class="server-error" role="alert">{{ error }}</p>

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

.server-error {
  padding: 10px 12px;
  border-radius: var(--radius-md);
  background: var(--color-danger-soft);
  color: var(--color-danger);
  font-size: 13px;
}

.footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 4px;
}
</style>
