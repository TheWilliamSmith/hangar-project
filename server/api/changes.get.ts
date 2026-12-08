import { changesQuerySchema } from '../../shared/schemas/changes'

export default defineServiceHandler((event) => {
  const { refresh } = readQueryInput(event, changesQuerySchema)
  return useChangesService(event).snapshot({ refresh })
})
