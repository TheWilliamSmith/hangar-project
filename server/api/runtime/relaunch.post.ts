import { relaunchSchema } from '../../../shared/schemas/runtime'

export default defineServiceHandler(async (event) => {
  const { key } = await readInput(event, relaunchSchema)
  return useRuntimeService(event).relaunch(key)
})
