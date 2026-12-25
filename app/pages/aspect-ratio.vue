<script setup lang="ts">
import { PUBLIC_BASE } from '../../src/metadata.mjs'
import { mountRatios } from '../../generated/shared.mjs'
import ratios from '../../generated/ratios.html?raw'

const title = 'アスペクト比を図で比較｜えいすく'
const url = new URL('aspect-ratio/', PUBLIC_BASE).href
useHead({
  title,
  link: [{ rel: 'canonical', href: url }],
  meta: [
    { property: 'og:url', content: url },
    { property: 'og:title', content: title },
    { name: 'twitter:title', content: title },
  ],
})
const selectedFilm = useState<string>('selected-film')
const applyFilm = useState<string>('apply-film')
const screenRatio = useState('screen-ratio', () => '2.39')

onMounted(() => {
  const { film, screen } = mountRatios(selectedFilm.value || '1.85', screenRatio.value)
  screen.addEventListener('change', () => {
    screenRatio.value = screen.value
  })
  document.getElementById('compare-list')!.addEventListener('click', () => {
    applyFilm.value = film.value
    return navigateTo('/')
  })
})
</script>

<!-- 単体版と共有する固定テンプレートのみ。入力値はHTMLに挿入しない。 -->
<!-- eslint-disable vue/no-v-html -->
<template>
  <main
    v-once
    id="ratios"
    aria-label="アスペクト比を図で比較"
    v-html="ratios"
  />
</template>
<!-- eslint-enable vue/no-v-html -->
