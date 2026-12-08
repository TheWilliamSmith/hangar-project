import type { ProjectChanges } from '../../../../shared/types/changes'

const OPEN_TASK = /^\s*[-*+]\s+\[ \]\s+(\S.*)$/
const MARKDOWN_NOISE = /^[\s#>*+-]+|[*_`]/g
const EXCERPT_MAX_LENGTH = 160

export function nextTask(notes: string): string | null {
  for (const line of notes.split('\n')) {
    const task = OPEN_TASK.exec(line)?.[1]?.trim()
    if (task) {
      return task.slice(0, EXCERPT_MAX_LENGTH)
    }
  }
  return null
}

export function noteExcerpt(notes: string): string | null {
  const line = notes
    .split('\n')
    .map(text => text.replace(MARKDOWN_NOISE, '').trim())
    .find(Boolean)
  return line ? line.slice(0, EXCERPT_MAX_LENGTH) : null
}

export function changesOf(changes: ProjectChanges[], projectId: string): ProjectChanges | null {
  return changes.find(entry => entry.projectId === projectId) ?? null
}

export function syncSummary(changes: ProjectChanges | null): string | null {
  if (!changes) {
    return null
  }
  const parts = [
    changes.unpushedCount ? `${changes.unpushedCount} to push` : null,
    changes.behind ? `${changes.behind} behind` : null,
    changes.branch && !changes.upstream ? 'not pushed yet' : null,
  ].filter(Boolean)
  return parts.length ? parts.join(' · ') : null
}
