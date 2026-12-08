export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },
  css: ['~/assets/css/main.css'],
  components: { dirs: [] },
  imports: { scan: false },
  app: {
    pageTransition: { name: 'page', mode: 'out-in' },
    head: {
      title: 'Hangar',
      htmlAttrs: { lang: 'en' },
      meta: [
        { name: 'application-name', content: 'Hangar' },
      ],
      link: [
        { rel: 'manifest', href: '/manifest.webmanifest' },
        { rel: 'icon', type: 'image/svg+xml', href: '/icons/icon.svg' },
        { rel: 'apple-touch-icon', href: '/icons/apple-touch-icon.png' },
      ],
    },
  },
  runtimeConfig: {
    projectsRoot: process.env.PROJECTS_ROOT ?? '',
    warpTabConfigsDir: '',
    dockerHost: '',
  },
  nitro: {
    preset: 'node-server',
  },
})
