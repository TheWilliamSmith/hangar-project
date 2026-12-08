import { lstat, open, readFile } from 'node:fs/promises'
import { join } from 'node:path'

export async function isRealDirectory(path: string): Promise<boolean> {
  return lstat(path).then(entry => entry.isDirectory(), () => false)
}

export async function realSubdirectory(base: string, ...segments: string[]): Promise<string | null> {
  let current = base
  for (const segment of segments) {
    current = join(current, segment)
    if (!(await isRealDirectory(current))) {
      return null
    }
  }
  return current
}

export async function readRegularBytes(path: string, maxBytes: number): Promise<Buffer | null> {
  try {
    const entry = await lstat(path)
    if (!entry.isFile() || entry.size > maxBytes) {
      return null
    }
    return await readFile(path)
  }
  catch {
    return null
  }
}

export async function readRegularFile(path: string, maxBytes: number): Promise<string | null> {
  return (await readRegularBytes(path, maxBytes))?.toString('utf8') ?? null
}

export async function readFileTail(path: string, maxBytes: number): Promise<string | null> {
  try {
    const entry = await lstat(path)
    if (!entry.isFile()) {
      return null
    }
    const length = Math.min(entry.size, maxBytes)
    const handle = await open(path, 'r')
    try {
      const buffer = Buffer.alloc(length)
      await handle.read(buffer, 0, length, entry.size - length)
      return buffer.toString('utf8')
    }
    finally {
      await handle.close()
    }
  }
  catch {
    return null
  }
}

export interface FileHead {
  content: string
  truncated: boolean
}

export async function readFileHead(path: string, maxBytes: number): Promise<FileHead | null> {
  try {
    const entry = await lstat(path)
    if (!entry.isFile()) {
      return null
    }
    const length = Math.min(entry.size, maxBytes)
    const handle = await open(path, 'r')
    try {
      const buffer = Buffer.alloc(length)
      const { bytesRead } = await handle.read(buffer, 0, length, 0)
      return { content: buffer.subarray(0, bytesRead).toString('utf8'), truncated: entry.size > maxBytes }
    }
    finally {
      await handle.close()
    }
  }
  catch {
    return null
  }
}
