import { configFileName } from '../../../shared/utils/config'

export default defineServiceHandler(async (event) => {
  const config = await useConfigService(event).export()
  setResponseHeaders(event, {
    'content-disposition': `attachment; filename="${configFileName(config.exportedAt)}"`,
    'cache-control': 'no-store',
  })
  return config
})
