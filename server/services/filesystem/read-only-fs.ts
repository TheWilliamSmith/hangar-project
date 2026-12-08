import type { PromiseFsClient } from 'isomorphic-git'
import { lstat, readdir, readFile, readlink, stat } from 'node:fs/promises'
import { sep } from 'node:path'
import type { FileIdentity } from '../git/git-index'

const NANOSECONDS = 1_000_000_000n
const NANOSECONDS_PER_MILLISECOND = 1_000_000n

export interface ReadOnlyFsOptions {
  identities?: ReadonlyMap<string, FileIdentity>
}

interface ExactStats {
  dev: number
  ino: number
  mode: number
  uid: number
  gid: number
  size: number
  mtimeMs: number
  ctimeMs: number
  mtimeSeconds: number
  mtimeNanoseconds: number
  ctimeSeconds: number
  ctimeNanoseconds: number
  isFile: () => boolean
  isDirectory: () => boolean
  isSymbolicLink: () => boolean
}

type BigStats = Awaited<ReturnType<typeof lstat>> & { mtimeNs: bigint, ctimeNs: bigint, dev: bigint, ino: bigint, mode: bigint, uid: bigint, gid: bigint, size: bigint }

function failure(code: string, message: string): Error {
  return Object.assign(new Error(message), { code })
}

async function refuseWrite(): Promise<never> {
  throw failure('EROFS', 'Hangar never writes to project folders')
}

function toExactStats(stats: BigStats): ExactStats {
  return {
    dev: Number(stats.dev),
    ino: Number(stats.ino),
    mode: Number(stats.mode),
    uid: Number(stats.uid),
    gid: Number(stats.gid),
    size: Number(stats.size),
    mtimeMs: Number(stats.mtimeNs / NANOSECONDS_PER_MILLISECOND),
    ctimeMs: Number(stats.ctimeNs / NANOSECONDS_PER_MILLISECOND),
    mtimeSeconds: Number(stats.mtimeNs / NANOSECONDS),
    mtimeNanoseconds: Number(stats.mtimeNs % NANOSECONDS),
    ctimeSeconds: Number(stats.ctimeNs / NANOSECONDS),
    ctimeNanoseconds: Number(stats.ctimeNs % NANOSECONDS),
    isFile: () => stats.isFile(),
    isDirectory: () => stats.isDirectory(),
    isSymbolicLink: () => stats.isSymbolicLink(),
  }
}

export function createReadOnlyFs(root: string, options: ReadOnlyFsOptions = {}): PromiseFsClient {
  const prefix = root.endsWith(sep) ? root : root + sep
  const identities = options.identities ?? new Map()

  function guard(path: unknown): string {
    if (typeof path !== 'string' || (path !== root && !path.startsWith(prefix))) {
      throw failure('EACCES', 'Path is outside the repository')
    }
    return path
  }

  function relative(path: string): string {
    return path === root ? '' : path.slice(prefix.length)
  }

  async function exactStats(path: unknown, follow: boolean): Promise<ExactStats> {
    const safe = guard(path)
    const raw = (follow ? await stat(safe, { bigint: true }) : await lstat(safe, { bigint: true })) as BigStats
    const stats = toExactStats(raw)
    const identity = identities.get(relative(safe))
    return identity ? { ...stats, ...identity } : stats
  }

  return {
    promises: {
      readFile: async (path: unknown, encoding?: unknown) => readFile(guard(path), encoding as Parameters<typeof readFile>[1]),
      readdir: async (path: unknown) => readdir(guard(path)),
      stat: async (path: unknown) => exactStats(path, true),
      lstat: async (path: unknown) => exactStats(path, false),
      readlink: async (path: unknown) => readlink(guard(path)),
      writeFile: refuseWrite,
      mkdir: refuseWrite,
      rmdir: refuseWrite,
      unlink: refuseWrite,
      symlink: refuseWrite,
      chmod: refuseWrite,
    },
  }
}
