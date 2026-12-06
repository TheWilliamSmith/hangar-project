import { openProjectSchema } from '../../../../shared/schemas/launch'

export default defineServiceHandler(async (event) => {
  const { target } = await readInput(event, openProjectSchema)
  return useProjectService(event).open(getRouterParam(event, 'id') ?? '', target)
})
