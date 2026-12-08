import type { GroupOption, RankedGroup } from '../../types/project/projects'
import { nameScore } from '../ui/match'
import { displayPath } from './projects'

const TRAIL_SCORE = 5
const PATH_SCORE = 6

function groupScore(group: GroupOption, query: string): number | null {
  if (!query) {
    return 0
  }
  const byName = nameScore(group.name, query)
  if (byName !== null) {
    return byName
  }
  if (group.trail.some(part => part.toLowerCase().includes(query))) {
    return TRAIL_SCORE
  }
  return displayPath(group.path).toLowerCase().includes(query) ? PATH_SCORE : null
}

export function containsFolder(group: GroupOption, folder: string): boolean {
  const target = displayPath(folder.trim().replace(/\/+$/, ''))
  return target.startsWith(`${displayPath(group.path)}/`)
}

export function rankGroups(groups: GroupOption[], query: string, folder: string, limit: number): RankedGroup[] {
  const normalized = query.trim().toLowerCase()
  return groups
    .flatMap((group) => {
      const score = groupScore(group, normalized)
      return score === null ? [] : [{ group: { ...group, fits: containsFolder(group, folder) }, score }]
    })
    .sort((a, b) => a.score - b.score
      || Number(b.group.fits) - Number(a.group.fits)
      || (a.group.fits ? b.group.path.length - a.group.path.length : 0)
      || a.group.name.localeCompare(b.group.name))
    .slice(0, limit)
    .map(item => item.group)
}

export function closestGroup(groups: GroupOption[], folder: string): GroupOption | null {
  return rankGroups(groups, '', folder, 1).find(group => group.fits) ?? null
}
