import { openProjectSchema } from '../../../../shared/schemas/launch'

export default defineServiceHandler(async (event) => {
  const { target } = await readInput(event, openProjectSchema)
  const settings = await useSettingsService(event).get()
  return useProjectService(event).open(getRouterParam(event, 'id') ?? '', target, settings)
})
