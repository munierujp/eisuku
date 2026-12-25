<script setup lang="ts">
import site from '../generated/site.html?raw'
import { mountGuide } from '../generated/shared.mjs'
import '../generated/comparison.css'

onMounted(mountGuide)
</script>

<template>
  <UApp>
    <NuxtRouteAnnouncer />
    <div class="comparison-page">
      <header>
        <h1>えいすく<span>〜映画館のスクリーン比べてみた〜</span></h1>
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
      <nav
        class="page-tabs"
        aria-label="メインナビゲーション"
      >
        <NuxtLink to="/">
          <UIcon
            name="i-lucide-table-properties"
            mode="svg"
          />
          スクリーン一覧
        </NuxtLink>
        <NuxtLink to="/aspect-ratio">
          <UIcon
            name="i-lucide-proportions"
            mode="svg"
          />
          アスペクト比を図で比較
        </NuxtLink>
      </nav>
      <!-- 比較図を見て戻ったときに検索条件・表示形式・表示済みの行を維持する。 -->
      <NuxtPage :keepalive="{ include: 'ScreenList' }" />
      <!-- 共通のヘルプとフッターはビルド時に生成したHTMLだけを使用する。 -->
      <!-- eslint-disable vue/no-v-html -->
      <div
        v-once
        v-html="site"
      />
      <!-- eslint-enable vue/no-v-html -->
    </div>
  </UApp>
</template>
