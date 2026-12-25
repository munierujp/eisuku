<script setup lang="ts">
import logo from '../../../assets/site/favicon.svg'
import counts from '../../generated/counts.json'
import { mountComparison } from '../../generated/comparison.mjs'
import '../../generated/comparison.css'

useHead({ link: [{ rel: 'icon', href: logo }] })
// 初回は生成済みのHTMLをそのまま使い、一覧全体をJSでも転送しない。
const initial = import.meta.client && useNuxtApp().isHydrating
  ? document.getElementById('comparison')?.innerHTML
  : undefined
const comparison = initial ?? (await import('../../generated/comparison.html?raw')).default
let dispose: (() => void) | undefined
onMounted(() => {
  dispose = mountComparison()
  const ratios = document.querySelector<HTMLDetailsElement>('#ratios')!
  const image = document.querySelector<SVGImageElement>('#sxLandscape')!
  function loadImage() {
    if (!ratios.open) return
    image.setAttribute('href', image.dataset.src!)
    ratios.removeEventListener('toggle', loadImage)
  }
  ratios.addEventListener('toggle', loadImage)
  loadImage()
})
onBeforeUnmount(() => dispose?.())
</script>

<template>
  <div class="comparison-page">
    <header>
      <h1>えいすく<span>〜映画館のスクリーン比べてみた〜</span></h1>
      <button
        id="coverage-button"
        type="button"
        aria-haspopup="dialog"
        aria-controls="coverage"
      >
        全国{{ counts.theaters }}館・{{ counts.screens }}スクリーン<span>内訳</span>
      </button>
      <div class="header-actions">
        <button
          id="help-button"
          type="button"
          aria-label="ヘルプ"
          title="ヘルプ"
          aria-haspopup="dialog"
          aria-controls="guide"
        >
          <UIcon
            name="i-lucide-circle-question-mark"
            mode="svg"
            class="size-5"
          />
        </button>
        <ThemeMenu />
      </div>
    </header>
    <!-- 劇場名やリンクを現行版と同じ処理で検証・エスケープしたビルド時のHTMLだけを使用する。 -->
    <!-- eslint-disable vue/no-v-html -->
    <div
      v-once
      id="comparison"
      v-html="comparison"
    />
    <!-- eslint-enable vue/no-v-html -->
  </div>
</template>
