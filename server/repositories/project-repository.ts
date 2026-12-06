import type { PrismaClient } from '../generated/prisma/client'
import type { ProjectRepository } from '../types/project'

const ORDER = [{ pinned: 'desc' as const }, { name: 'asc' as const }]

export function createProjectRepository(prisma: PrismaClient): ProjectRepository {
  return {
    findAll: () => prisma.project.findMany({ orderBy: ORDER }),
    findById: id => prisma.project.findUnique({ where: { id } }),
    findByPath: path => prisma.project.findUnique({ where: { path } }),
    findChildren: id => prisma.project.findMany({ where: { parentId: id }, orderBy: ORDER }),
    create: data => prisma.project.create({ data }),
    update: (id, data) => prisma.project.update({ where: { id }, data }),
    markOpened: (id, at) => prisma.project.update({ where: { id }, data: { lastOpenedAt: at } }),
    async delete(id) {
      await prisma.project.delete({ where: { id } })
    },
  }
}
