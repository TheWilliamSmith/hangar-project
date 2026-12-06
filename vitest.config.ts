import { defineVitestProject } from '@nuxt/test-utils/config'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'unit',
          include: ['tests/server/**/*.test.ts', 'tests/shared/**/*.test.ts', 'tests/app/utils/**/*.test.ts', 'tests/public/**/*.test.ts'],
          environment: 'node',
          testTimeout: 20000,
          hookTimeout: 20000,
        },
      },
      await defineVitestProject({
        test: {
          name: 'nuxt',
          include: ['tests/app/components/**/*.test.ts', 'tests/app/composables/**/*.test.ts'],
          environment: 'nuxt',
          environmentOptions: {
            nuxt: { domEnvironment: 'happy-dom' },
          },
        },
      }),
    ],
  },
})
