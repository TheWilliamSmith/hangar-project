export default defineServiceHandler(event => useProjectService(event).get(getRouterParam(event, 'id') ?? ''))
