<script setup lang="ts">
import { description, PUBLIC_BASE, siteName } from '../../src/metadata.mjs'
import { mountComparison } from '../../generated/comparison.mjs'

defineOptions({ name: 'ScreenList' })
useHead({
  script: [{
    type: 'application/ld+json',
    textContent: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: siteName,
      description,
      url: PUBLIC_BASE,
    }),
  }],
})
const selectedFilm = useState<string>('selected-film')
const applyFilm = useState<string>('apply-film')

// 初回は生成済みのHTMLをそのまま使い、一覧全体をJSでも転送しない。
const initial = import.meta.client && useNuxtApp().isHydrating
  ? document.getElementById('comparison')?.innerHTML
  : undefined
const comparison = initial ?? (await import('../../generated/comparison.html?raw')).default

let list: ReturnType<typeof mountComparison> | undefined
onMounted(() => {
  list = mountComparison()
  applySelection()
})
onBeforeRouteLeave(() => {
  selectedFilm.value = document.querySelector<HTMLSelectElement>('#compareFilm')?.value || ''
})
onActivated(() => {
  list?.resume()
  applySelection()
})
function applySelection() {
  if (!applyFilm.value) return
  const select = document.querySelector<HTMLSelectElement>('#compareFilm')!
  select.value = applyFilm.value
  applyFilm.value = ''
  select.dispatchEvent(new Event('change'))
  select.focus({ preventScroll: true })
}
onBeforeUnmount(() => list?.dispose())
</script>

<!-- 劇場名やリンクを単体HTMLと同じ処理で検証・エスケープしたビルド時のHTMLだけを使用する。 -->
<!-- eslint-disable vue/no-v-html -->
<template>
  <div
    v-once
    id="comparison"
    v-html="comparison"
  />
</template>
<!-- eslint-enable vue/no-v-html -->
