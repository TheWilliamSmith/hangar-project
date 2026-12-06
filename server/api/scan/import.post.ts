import { importProjectsSchema } from '../../../shared/schemas/scan'

export default defineServiceHandler(async (event) => {
  const input = await readInput(event, importProjectsSchema)
  return useScanService(event).import(input)
})
