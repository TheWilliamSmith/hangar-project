<script setup lang="ts">
import { Search } from 'lucide-vue-next'
import { computed, ref } from 'vue'
import type { LinkIcon } from '../../../../../shared/types/links'
import { LINK_ICON_GROUPS, LinkIconView, linkIconLabel, matchesIcon } from '../../../../utils/project/details/link-icons'

const model = defineModel<LinkIcon>({ required: true })
const emit = defineEmits<{
  pick: [icon: LinkIcon]
}>()

const query = ref('')

const groups = computed(() => LINK_ICON_GROUPS
  .map(group => ({ ...group, icons: group.icons.filter(icon => matchesIcon(icon, query.value)) }))
  .filter(group => group.icons.length > 0))

function pick(icon: LinkIcon): void {
  model.value = icon
  emit('pick', icon)
}
</script>

<template>
  <div class="picker">
    <div class="search">
      <Search :size="14" />
      <input
        v-model="query"
        name="icon-search"
        class="search-input"
        type="search"
        placeholder="Search icons: linear, figma, staging…"
        autocomplete="off"
        spellcheck="false"
        aria-label="Search icons"
      >
    </div>
    <div class="groups">
      <section v-for="group in groups" :key="group.key" class="group">
        <h3 class="mono-label">{{ group.label }}</h3>
        <div class="grid" role="radiogroup" :aria-label="`${group.label} icons`">
          <button
            v-for="icon in group.icons"
            :key="icon"
            type="button"
            role="radio"
            class="icon-option"
            :class="{ selected: model === icon }"
            :aria-checked="model === icon"
            :aria-label="linkIconLabel(icon)"
            :title="linkIconLabel(icon)"
            :data-icon-option="icon"
            @click="pick(icon)"
          >
            <LinkIconView :icon="icon" :size="18" />
          </button>
        </div>
      </section>
      <p v-if="!groups.length" class="empty">No icon matches “{{ query }}”.</p>
    </div>
  </div>
</template>

<style scoped>
.picker {
  display: grid;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface-muted);
}

.search {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
  border-bottom: 1px solid var(--color-border);
  color: var(--color-text-subtle);
}

.search-input {
  flex: 1;
  height: 36px;
  border: 0;
  background: transparent;
  color: var(--color-text);
  font: inherit;
  font-size: 13px;
  outline: none;
}

.groups {
  display: grid;
  gap: 14px;
  max-height: 220px;
  padding: 12px;
  overflow-y: auto;
}

.group {
  display: grid;
  gap: 8px;
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(36px, 1fr));
  gap: 4px;
}

.icon-option {
  display: grid;
  place-items: center;
  height: 36px;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text-muted);
  cursor: pointer;
}

.icon-option:hover {
  border-color: var(--color-border);
  background: var(--color-surface);
  color: var(--color-text);
}

.icon-option.selected {
  border-color: var(--color-primary);
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: 0 0 0 1px var(--color-primary);
}

.empty {
  color: var(--color-text-subtle);
  font-size: 13px;
}
</style>
