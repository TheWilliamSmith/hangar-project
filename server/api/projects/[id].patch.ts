import { updateProjectSchema } from '../../../shared/schemas/project'

export default defineServiceHandler(async (event) => {
  const input = await readInput(event, updateProjectSchema)
  return useProjectService(event).update(getRouterParam(event, 'id') ?? '', input)
})
