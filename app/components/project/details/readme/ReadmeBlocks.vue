<script setup lang="ts">
import type { ReadmeBlock } from '../../../../../shared/types/readme'
import ReadmeInlines from './ReadmeInlines.vue'

defineProps<{
  blocks: ReadmeBlock[]
}>()

function headingTag(depth: number): string {
  return `h${Math.min(6, depth + 2)}`
}
</script>

<template>
  <template v-for="(block, index) in blocks" :key="index">
    <component :is="headingTag(block.depth)" v-if="block.type === 'heading'" class="readme-heading" :class="`level-${block.depth}`">
      <ReadmeInlines :nodes="block.children" />
    </component>
    <p v-else-if="block.type === 'paragraph'" class="readme-paragraph"><ReadmeInlines :nodes="block.children" /></p>
    <pre v-else-if="block.type === 'code'" class="readme-code mono" :data-lang="block.lang ?? undefined"><code>{{ block.value }}</code></pre>
    <blockquote v-else-if="block.type === 'quote'" class="readme-quote"><ReadmeBlocks :blocks="block.children" /></blockquote>
    <component :is="block.ordered ? 'ol' : 'ul'" v-else-if="block.type === 'list'" class="readme-list" :start="block.start ?? undefined">
      <li v-for="(item, position) in block.items" :key="position" :class="{ task: item.checked !== null }">
        <input v-if="item.checked !== null" type="checkbox" class="task-box" :checked="item.checked" disabled :aria-label="item.checked ? 'Done' : 'To do'">
        <ReadmeBlocks :blocks="item.children" />
      </li>
    </component>
    <div v-else-if="block.type === 'table'" class="readme-table-wrap">
      <table class="readme-table">
        <thead v-if="block.rows[0]">
          <tr>
            <th v-for="(cell, column) in block.rows[0]" :key="column" :style="{ textAlign: block.align[column] ?? undefined }">
              <ReadmeInlines :nodes="cell" />
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, line) in block.rows.slice(1)" :key="line">
            <td v-for="(cell, column) in row" :key="column" :style="{ textAlign: block.align[column] ?? undefined }">
              <ReadmeInlines :nodes="cell" />
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <hr v-else-if="block.type === 'rule'" class="readme-rule">
  </template>
</template>

<style scoped>
.readme-heading {
  margin: 1.4em 0 0.5em;
  color: var(--color-text);
  font-weight: 600;
  line-height: 1.3;
}

.readme-heading:first-child {
  margin-top: 0;
}

.level-1 {
  padding-bottom: 8px;
  border-bottom: 1px solid var(--color-border);
  font-size: 20px;
}

.level-2 {
  padding-bottom: 6px;
  border-bottom: 1px solid var(--color-border);
  font-size: 17px;
}

.level-3 {
  font-size: 15px;
}

.level-4,
.level-5,
.level-6 {
  font-size: 13.5px;
}

.readme-paragraph {
  margin: 0 0 0.9em;
}

.readme-code {
  margin: 0 0 1em;
  padding: 12px 14px;
  overflow-x: auto;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface-muted);
  font-size: 12.5px;
  line-height: 1.6;
  white-space: pre;
}

.readme-quote {
  margin: 0 0 1em;
  padding: 2px 0 2px 14px;
  border-left: 3px solid var(--color-border-strong);
  color: var(--color-text-muted);
}

.readme-list {
  margin: 0 0 0.9em;
  padding-left: 22px;
}

.readme-list li {
  margin: 0.25em 0;
}

.readme-list li > :deep(.readme-paragraph) {
  margin: 0;
}

.readme-list li > :deep(.readme-list) {
  margin: 0.25em 0 0;
}

.readme-list li.task {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-left: -22px;
  list-style: none;
}

.task-box {
  accent-color: var(--color-accent);
}

.readme-table-wrap {
  margin: 0 0 1em;
  overflow-x: auto;
}

.readme-table {
  border-collapse: collapse;
  font-size: 13px;
}

.readme-table th,
.readme-table td {
  padding: 6px 12px;
  border: 1px solid var(--color-border);
  text-align: left;
}

.readme-table th {
  background: var(--color-surface-muted);
  font-weight: 600;
}

.readme-rule {
  margin: 1.4em 0;
  border: 0;
  border-top: 1px solid var(--color-border);
}
</style>
