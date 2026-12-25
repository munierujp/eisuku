import { defineConfig } from 'eslint/config'
import { munieru } from '@munierujp/eslint-config'

export default defineConfig([
  { ignores: ['build/**', 'prototype/.nuxt/**', 'prototype/.output/**', 'prototype/generated/**'] },
  ...munieru({ ts: true })
])
