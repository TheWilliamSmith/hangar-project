import { computed } from 'vue'
import type { CreateProjectInput, UpdateProjectInput } from '../../../shared/schemas/project'
import type { ProjectNode } from '../../../shared/types/project'
import { withoutArchived } from '../../utils/project/projects'

export function useProjects() {
  const { data, status, error, refresh } = useFetch<ProjectNode[]>('/api/projects', {
    key: 'projects',
    default: () => [],
  })

  const projects = computed(() => data.value ?? [])
  const activeProjects = computed(() => withoutArchived(projects.value))

  function projectUrl(id: string): string {
    return `/api/projects/${encodeURIComponent(id)}`
  }

  async function refreshAll(): Promise<void> {
    await Promise.all([refresh(), refreshNuxtData(['insights', 'health'])])
  }

  async function create(input: CreateProjectInput): Promise<void> {
    await $fetch('/api/projects', { method: 'POST', body: input })
    await refreshAll()
  }

  async function update(id: string, input: UpdateProjectInput): Promise<void> {
    await $fetch(projectUrl(id), { method: 'PATCH', body: input })
    await refreshAll()
  }

  async function remove(id: string): Promise<void> {
    await $fetch(projectUrl(id), { method: 'DELETE' })
    await Promise.all([refresh(), refreshNuxtData('health')])
  }

  return { projects, activeProjects, status, error, create, update, remove }
}
