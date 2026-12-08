import { importConfigSchema } from '../../../shared/schemas/config'
import { MAX_CONFIG_BYTES } from '../../../shared/types/config'

export default defineServiceHandler(async (event) => {
  assertBodySize(event, MAX_CONFIG_BYTES)
  const input = await readInput(event, importConfigSchema)
  return useConfigService(event).import(input)
})
