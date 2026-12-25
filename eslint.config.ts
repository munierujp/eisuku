import { defineConfig } from 'eslint/config'
import { munieru } from '@munierujp/eslint-config'
import globals from 'globals'

export default defineConfig([
  { ignores: ['build/**'] },
  ...munieru({ ts: true }),
  {
    files: ['**/*.{mjs,js}'],
    rules: {
      'jsdoc/require-jsdoc': ['error', { publicOnly: true }]
    }
  },
  {
    files: ['src/*.js', 'checks/page.js'],
    languageOptions: { sourceType: 'script', globals: globals.browser }
  }
])
