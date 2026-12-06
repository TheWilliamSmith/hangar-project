export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  css: ['~/assets/css/main.css'],
  app: {
    head: {
      title: 'Hangar',
      htmlAttrs: { lang: 'en' },
    },
  },
  runtimeConfig: {
    projectsRoot: process.env.PROJECTS_ROOT ?? '',
  },
  nitro: {
    preset: 'node-server',
  },
})
