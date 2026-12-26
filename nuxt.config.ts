import { writeSiteLicenses } from './scripts/licenses.mjs'
import { description, icons, tags, siteName, PUBLIC_BASE } from './src/metadata.mjs'

export default defineNuxtConfig({
  compatibilityDate: '2026-11-12',
  ssr: true,
  telemetry: false,
  devtools: { enabled: false },
  modules: ['@nuxt/image', '@nuxtjs/robots', '@nuxtjs/sitemap', 'nuxt-schema-org', '@nuxt/ui', '@nuxt/eslint'],
  site: {
    url: PUBLIC_BASE,
    name: siteName,
    description,
    defaultLocale: 'ja',
    trailingSlash: true,
  },
  sitemap: { autoLastmod: false, discoverImages: false, xsl: false },
  schemaOrg: { reactive: true },
  ui: { fonts: false, eslint: true },
  colorMode: { preference: 'system', fallback: 'light', dataValue: 'theme', storageKey: 'screenx-theme' },
  icon: {
    provider: { server: 'server', client: 'none' },
    fallbackToApi: false,
    serverBundle: { collections: ['lucide'] },
    clientBundle: { scan: { globInclude: ['app/**/*.{vue,ts}'] } },
  },
  css: ['~~/assets/style/main.css'],
  image: { provider: 'ipx', quality: 100 },
  nitro: { preset: 'github_pages' },
  vite: { $client: { build: { license: { fileName: '_nuxt/licenses.json' } } } },
  hooks: {
    'nitro:build:public-assets' (nitro) {
      writeSiteLicenses(nitro.options.output.publicDir)
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'ja' },
      title: siteName,
      link: [
        { rel: 'canonical', href: PUBLIC_BASE },
        ...icons.map(([rel, type, sizes, file]) => ({ rel, type, sizes, href: '/' + file })),
      ],
      meta: [
        ...Object.entries(tags).map(([key, content]) => key.startsWith('og:')
          ? { property: key, content }
          : { name: key, content }),
        { name: 'color-scheme', content: 'light dark' },
      ],
    },
  },
})
