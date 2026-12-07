import { stopSchema } from '../../../shared/schemas/runtime'

export default defineServiceHandler(async (event) => {
  return useRuntimeService(event).stop(await readInput(event, stopSchema))
})
