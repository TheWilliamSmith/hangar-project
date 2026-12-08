import type { ImportProjectsInput } from '../../../shared/schemas/scan'
import type { ImportResult, ImportSkip, ScanNode } from '../../../shared/types/scan'
import { DomainError } from '../../errors/domain-error'
import type { ProjectRepository, ProjectService } from '../../types/project'
import type { ProjectScanner, ScanService } from '../../types/scan'
import { isInside } from '../security/path-validator'

function markExisting(nodes: ScanNode[], existing: Map<string, string>): ScanNode[] {
  return nodes.map(node => ({
    ...node,
    existingId: existing.get(node.path) ?? null,
    children: markExisting(node.children, existing),
  }))
}

function closestAncestor(path: string, known: Map<string, string>): string | null {
  let best: string | null = null
  for (const candidate of known.keys()) {
    if (isInside(path, candidate) && (best === null || candidate.length > best.length)) {
      best = candidate
    }
  }
  return best === null ? null : known.get(best) ?? null
}

function depthOf(path: string): number {
  return path.split('/').length
}

export function createScanService(scanner: ProjectScanner, repository: ProjectRepository, projects: ProjectService): ScanService {
  async function knownPaths(): Promise<Map<string, string>> {
    const records = await repository.findAll()
    return new Map(records.map(record => [record.path, record.id]))
  }

  return {
    async scan() {
      const result = await scanner.scan()
      return { ...result, nodes: markExisting(result.nodes, await knownPaths()) }
    },

    async import(input: ImportProjectsInput): Promise<ImportResult> {
      const known = await knownPaths()
      const skipped: ImportSkip[] = []
      let created = 0
      const items = [...input.items].sort((a, b) => depthOf(a.path) - depthOf(b.path))
      for (const item of items) {
        try {
          const project = await projects.create({
            name: item.name,
            path: item.path,
            parentId: closestAncestor(item.path, known),
            pinned: false,
            tags: [],
          })
          known.set(project.path, project.id)
          created += 1
        }
        catch (error) {
          if (!(error instanceof DomainError)) {
            throw error
          }
          skipped.push({ path: item.path, reason: error.message })
        }
      }
      return { created, skipped }
    },
  }
}
