export default defineServiceHandler(async (event) => {
  await useProjectService(event).remove(getRouterParam(event, 'id') ?? '')
  setResponseStatus(event, 204)
  return null
})
