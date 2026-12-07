export default defineServiceHandler(event => useDetailsService(event).get(getRouterParam(event, 'id') ?? ''))
