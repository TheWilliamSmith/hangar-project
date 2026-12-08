export default defineNitroPlugin(() => {
  useChangesService().snapshot({ refresh: true }).catch(() => null)
})
