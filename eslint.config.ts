import { defineConfig } from 'eslint/config'
import { munieru } from '@munierujp/eslint-config'

export default defineConfig([
  { ignores: ['build/**', '.nuxt/**', '.output/**', 'generated/**', 'dist/**', 'app/**', 'nuxt.config.ts', 'eslint.nuxt.config.mjs'] },
  ...munieru({ ts: true })
])
