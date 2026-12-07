import { updateSettingsSchema } from '../../../shared/schemas/settings'

export default defineServiceHandler(async (event) => {
  const input = await readInput(event, updateSettingsSchema)
  return useSettingsService(event).update(input)
})
