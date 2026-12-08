async function warmUp(): Promise<void> {
  await useChangesService().snapshot({ refresh: true }).catch(() => null)
  await useStatsService().get({ range: '30d', timezoneOffset: 0, refresh: false }).catch(() => null)
}

export default defineNitroPlugin(() => {
  void warmUp()
})
