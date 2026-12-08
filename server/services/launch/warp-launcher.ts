import { DomainError } from '../../errors/domain-error'
import type { TabConfigWriter, WarpLauncher } from '../../types/run'
import { renderTabConfig } from './tab-config'

const PARAMETER_MARK = '{{'

export function createWarpLauncher(writer: TabConfigWriter): WarpLauncher {
  return {
    async launch({ stem, name, directory, commands }) {
      if (directory?.includes(PARAMETER_MARK)) {
        throw new DomainError('invalid_path', 'Warp cannot run in a folder whose path contains "{{"')
      }
      await writer.write(stem, renderTabConfig({ name, directory, commands }))
      return { url: `warp://tab_config/${encodeURIComponent(stem)}` }
    },
  }
}
