import { computed } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import { parseTagQuery, serializeTagQuery, TAG_QUERY_KEY, toggledTags } from '../../utils/project/tags'

const PROJECTS_PATH = '/'

export function useTagFilter() {
  const route = useRoute()

  const onProjects = computed(() => route.path === PROJECTS_PATH)
  const selected = computed(() => (onProjects.value ? parseTagQuery(route.query[TAG_QUERY_KEY]) : []))

  function locationFor(tags: string[]): RouteLocationRaw {
    const query = onProjects.value ? Object.fromEntries(Object.entries(route.query).filter(([key]) => key !== TAG_QUERY_KEY)) : {}
    const value = serializeTagQuery(tags)
    return { path: PROJECTS_PATH, query: value ? { ...query, [TAG_QUERY_KEY]: value } : query }
  }

  function toggleLocation(tag: string): RouteLocationRaw {
    return locationFor(onProjects.value ? toggledTags(selected.value, tag) : [tag])
  }

  function isSelected(tag: string): boolean {
    return selected.value.includes(tag)
  }

  async function clear(): Promise<void> {
    await navigateTo(locationFor([]), { replace: true })
  }

  return { selected, isSelected, toggleLocation, clear }
}
