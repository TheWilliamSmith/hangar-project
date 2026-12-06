import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { PrismaClient } from '../../../server/generated/prisma/client'
import { createTestDatabase, type TestDatabase } from '../../helpers/database'

describe('Project model', () => {
  let database: TestDatabase
  let prisma: PrismaClient

  beforeAll(async () => {
    database = await createTestDatabase()
    prisma = database.prisma
  })

  afterAll(async () => {
    await database.dispose()
  })

  beforeEach(async () => {
    await prisma.project.deleteMany()
  })

  it('applies default values on creation', async () => {
    const project = await prisma.project.create({
      data: { name: 'hangar', path: '/Users/dev/hangar' },
    })

    expect(project.id).toEqual(expect.any(String))
    expect(project.parentId).toBeNull()
    expect(project.pinned).toBe(false)
    expect(project.tags).toBe('')
    expect(project.lastOpenedAt).toBeNull()
    expect(project.createdAt).toBeInstanceOf(Date)
    expect(project.updatedAt).toBeInstanceOf(Date)
  })

  it('rejects two projects with the same path', async () => {
    await prisma.project.create({ data: { name: 'first', path: '/Users/dev/same' } })

    await expect(
      prisma.project.create({ data: { name: 'second', path: '/Users/dev/same' } }),
    ).rejects.toMatchObject({ code: 'P2002' })
  })

  it('links children to their parent group', async () => {
    const group = await prisma.project.create({
      data: {
        name: 'group',
        path: '/Users/dev/group',
        children: {
          create: [
            { name: 'api', path: '/Users/dev/group/api' },
            { name: 'web', path: '/Users/dev/group/web' },
          ],
        },
      },
      include: { children: { orderBy: { name: 'asc' } } },
    })

    expect(group.children.map(child => child.name)).toEqual(['api', 'web'])
    expect(group.children.every(child => child.parentId === group.id)).toBe(true)
  })

  it('deletes children when their parent group is deleted', async () => {
    const group = await prisma.project.create({
      data: {
        name: 'group',
        path: '/Users/dev/group',
        children: { create: [{ name: 'api', path: '/Users/dev/group/api' }] },
      },
    })

    await prisma.project.delete({ where: { id: group.id } })

    await expect(prisma.project.count()).resolves.toBe(0)
  })

  it('rejects a parent that does not exist', async () => {
    await expect(
      prisma.project.create({
        data: { name: 'orphan', path: '/Users/dev/orphan', parentId: 'missing' },
      }),
    ).rejects.toMatchObject({ code: 'P2003' })
  })

  it('refreshes updatedAt on update', async () => {
    const project = await prisma.project.create({
      data: { name: 'hangar', path: '/Users/dev/hangar' },
    })
    await new Promise(resolve => setTimeout(resolve, 5))

    const updated = await prisma.project.update({
      where: { id: project.id },
      data: { pinned: true },
    })

    expect(updated.updatedAt.getTime()).toBeGreaterThan(project.updatedAt.getTime())
  })
})
