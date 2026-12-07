import { runProjectSchema } from '../../../../shared/schemas/run'

export default defineServiceHandler(async (event) => {
  const { target } = await readInput(event, runProjectSchema)
  return useRunService(event).run(getRouterParam(event, 'id') ?? '', target)
})
