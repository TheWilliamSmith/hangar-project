import { createConfigForNuxt } from '@nuxt/eslint-config/flat'

export default createConfigForNuxt({
  features: {
    stylistic: true,
    typescript: true,
  },
})
  .prepend({
    ignores: ['server/generated/**', '.nuxt/**', '.output/**', '.data/**'],
  })
  .append({
    rules: {
      'vue/max-attributes-per-line': 'off',
      'vue/singleline-html-element-content-newline': 'off',
    },
  })
