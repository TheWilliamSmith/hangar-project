import { randomUUID } from 'node:crypto'
import { lstat, rename, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { DomainError } from '../../errors/domain-error'
import type { TabConfigWriter } from '../../types/run'

const STEM = /^hangar_[a-z0-9]+$/
const FILE_MODE = 0o600

const NOT_MOUNTED = 'The Warp tab configs folder is not mounted: set WARP_TAB_CONFIGS and restart Hangar'

export function createTabConfigWriter(directory: string): TabConfigWriter {
  async function folder(): Promise<string> {
    const info = directory ? await lstat(directory).catch(() => null) : null
    if (!info?.isDirectory()) {
      throw new DomainError('unavailable', NOT_MOUNTED)
    }
    return directory
  }

  return {
    async write(stem: string, content: string): Promise<void> {
      if (!STEM.test(stem)) {
        throw new Error('Invalid tab config name')
      }
      const root = await folder()
      const target = join(root, `${stem}.toml`)
      const existing = await lstat(target).catch(() => null)
      if (existing && !existing.isFile()) {
        throw new DomainError('unavailable', `${stem}.toml in the Warp tab configs folder is not a regular file`)
      }
      const temporary = join(root, `.${stem}.${randomUUID()}.tmp`)
      await writeFile(temporary, content, { flag: 'wx', mode: FILE_MODE })
      try {
        await rename(temporary, target)
      }
      catch (error) {
        await rm(temporary, { force: true })
        throw error
      }
    },
  }
}
