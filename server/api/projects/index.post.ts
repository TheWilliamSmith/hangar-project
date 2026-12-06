import { createProjectSchema } from '../../../shared/schemas/project'

export default defineServiceHandler(async (event) => {
  const input = await readInput(event, createProjectSchema)
  const project = await useProjectService(event).create(input)
  setResponseStatus(event, 201)
  return project
})
