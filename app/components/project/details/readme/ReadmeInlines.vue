<script setup lang="ts">
import { Image } from 'lucide-vue-next'
import type { ReadmeInline } from '../../../../../shared/types/readme'

defineProps<{
  nodes: ReadmeInline[]
}>()
</script>

<template>
  <template v-for="(node, index) in nodes" :key="index">
    <template v-if="node.type === 'text'">{{ node.value }}</template>
    <strong v-else-if="node.type === 'strong'"><ReadmeInlines :nodes="node.children" /></strong>
    <em v-else-if="node.type === 'emphasis'"><ReadmeInlines :nodes="node.children" /></em>
    <del v-else-if="node.type === 'delete'"><ReadmeInlines :nodes="node.children" /></del>
    <code v-else-if="node.type === 'code'" class="inline-code">{{ node.value }}</code>
    <br v-else-if="node.type === 'break'">
    <a
      v-else-if="node.type === 'link' && node.href"
      :href="node.href"
      target="_blank"
      rel="noopener noreferrer nofollow"
      class="readme-link"
    ><ReadmeInlines :nodes="node.children" /></a>
    <span v-else-if="node.type === 'link'" class="readme-local-link" title="Local link: open the file in your editor"><ReadmeInlines :nodes="node.children" /></span>
    <span v-else-if="node.type === 'image'" class="readme-image" :title="node.alt ? `Image not loaded: ${node.alt}` : 'Image not loaded'" data-testid="readme-image">
      <Image :size="12" />
      {{ node.alt || 'Image' }}
    </span>
  </template>
</template>

<style scoped>
.inline-code {
  padding: 1px 5px;
  border-radius: 5px;
  background: var(--color-surface-hover);
  font-family: var(--font-mono);
  font-size: 0.88em;
}

.readme-link {
  color: var(--color-accent);
  text-decoration: underline;
  text-decoration-color: var(--color-accent-border);
  text-underline-offset: 3px;
}

.readme-link:hover {
  text-decoration-color: currentcolor;
}

.readme-local-link {
  text-decoration: underline dotted;
  text-decoration-color: var(--color-border-strong);
  text-underline-offset: 3px;
}

.readme-image {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 240px;
  padding: 0 7px;
  overflow: hidden;
  border: 1px dashed var(--color-border-strong);
  border-radius: 999px;
  color: var(--color-text-subtle);
  font-size: 11.5px;
  line-height: 20px;
  text-overflow: ellipsis;
  vertical-align: middle;
  white-space: nowrap;
}
</style>
