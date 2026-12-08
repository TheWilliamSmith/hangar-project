import { createPrismaClient } from '../database/client'
import type { PrismaClient } from '../generated/prisma/client'

let client: PrismaClient | undefined

export function usePrisma(): PrismaClient {
  client ??= createPrismaClient(process.env.DATABASE_URL ?? '')
  return client
}
