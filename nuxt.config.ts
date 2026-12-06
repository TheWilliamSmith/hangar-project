export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  runtimeConfig: {
    projectsRoot: '',
  },
  nitro: {
    preset: 'node-server',
  },
})
