import { icons, tags, title } from './src/metadata.mjs'

export default defineNuxtConfig({
  compatibilityDate: '2026-11-12',
  ssr: true,
  telemetry: false,
  devtools: { enabled: false },
  modules: ['@nuxt/image', '@nuxt/ui', '@nuxt/eslint'],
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
  nitro: { preset: 'static' },
  app: {
    head: {
      htmlAttrs: { lang: 'ja' },
      title,
      link: icons.map(([rel, type, sizes, file]) => ({ rel, type, sizes, href: '/' + file })),
      meta: [
        ...Object.entries(tags).map(([key, content]) => key.startsWith('og:')
          ? { property: key, content }
          : { name: key, content }),
        { name: 'robots', content: 'noindex' },
        { name: 'color-scheme', content: 'light dark' },
      ],
    },
  },
})
