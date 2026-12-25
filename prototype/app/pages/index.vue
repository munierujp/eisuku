<script setup lang="ts">
import logo from '../../../assets/site/favicon.svg'
import screens from '../screens.generated.json'

useHead({ link: [{ rel: 'icon', href: logo }] })

const formats = [...new Set(screens.map(screen => screen.format))]
const prefectures = [...new Set(screens.map(screen => screen.prefecture))]
const groups = [...new Set(screens.map(screen => screen.group))]
const ratios = [...new Set(screens.map(screen => screen.ratio))]
const format = ref<string[]>([])
const prefecture = ref<string[]>([])
const group = ref<string[]>([])
const ratio = ref<string[]>([])
const query = ref('')
const layout = ref<'cards' | 'list'>()
const colorMode = useColorMode()
const pageSize = 24
const limit = ref(pageSize)
const listEnd = useTemplateRef('listEnd')

onMounted(() => {
  layout.value = matchMedia('(max-width: 760px)').matches ? 'cards' : 'list'
})

function formatColor(name: string) {
  if (name === 'ScreenX' || name === 'ULTRA 4DX') return 'error'
  if (name === '4DX' || name === 'MX4D') return 'success'
  if (name.startsWith('Dolby')) return 'neutral'
  return 'primary'
}

function normalize(text: string) {
  return text.normalize('NFKC').toLowerCase()
}

function matches(selected: string[], value: string) {
  return !selected.length || selected.includes(value)
}

const results = computed(() => {
  const words = normalize(query.value).trim().split(/\s+/)
  return screens.filter(screen => {
    const haystack = normalize([screen.theater, screen.group, screen.prefecture, screen.format].join(' '))
    return words.every(word => haystack.includes(word))
      && matches(format.value, screen.format)
      && matches(prefecture.value, screen.prefecture)
      && matches(group.value, screen.group)
      && matches(ratio.value, screen.ratio)
  })
})
const theaterCount = computed(() => new Set(results.value.map(screen => screen.theater)).size)
watch(results, () => { limit.value = pageSize })

// 追加後も末尾が画面内に収まる場合に備え、表示件数が変わるたびに新しい末尾を監視する。
watch(listEnd, (target, _, onCleanup) => {
  if (!target) return

  const observer = new IntersectionObserver((entries) => {
    if (target === listEnd.value && entries.some(entry => entry.isIntersecting)) {
      limit.value += pageSize
    }
  }, { rootMargin: '0px 0px 480px' })

  observer.observe(target)
  onCleanup(() => observer.disconnect())
})

function reset() {
  query.value = ''
  format.value = []
  prefecture.value = []
  group.value = []
  ratio.value = []
}
</script>

<template>
  <div
    class="min-h-screen bg-muted/50"
    :class="layout ?? 'auto'"
  >
    <header class="border-b border-default bg-default">
      <UContainer class="flex items-center gap-3 py-4">
        <img
          :src="logo"
          width="38"
          height="38"
          alt=""
        >
        <h1 class="text-2xl font-bold text-highlighted">
          えいすく
        </h1>
        <span class="hidden text-sm text-muted sm:block">〜映画館のスクリーン比べてみた〜</span>
        <UBadge
          class="ms-auto"
          color="neutral"
          variant="subtle"
        >
          Nuxt 検証版
        </UBadge>
        <UButton
          aria-label="テーマを切り替える"
          color="neutral"
          variant="ghost"
          size="xl"
          @click="colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'"
        >
          <UIcon
            name="i-lucide-moon"
            class="dark:hidden"
          />
          <UIcon
            name="i-lucide-sun"
            class="hidden dark:block"
          />
        </UButton>
      </UContainer>
    </header>
    <UContainer
      as="main"
      class="py-6"
    >
      <div
        class="grid grid-cols-2 gap-2 lg:flex lg:flex-wrap"
        role="search"
      >
        <UInput
          v-model="query"
          type="search"
          icon="i-lucide-search"
          size="xl"
          class="col-span-2 min-h-11 flex-1"
          placeholder="劇場名・都道府県・上映方式"
          aria-label="スクリーンを検索"
        />
        <ScreenFilter
          v-model="format"
          label="上映方式"
          :options="formats"
        />
        <ScreenFilter
          v-model="prefecture"
          label="都道府県"
          :options="prefectures"
        />
        <ScreenFilter
          v-model="group"
          label="グループ"
          :options="groups"
        />
        <ScreenFilter
          v-model="ratio"
          label="正面スクリーン比率"
          short-label="正面比率"
          :options="ratios"
        />
        <UButton
          variant="ghost"
          class="col-span-2 justify-center"
          @click="reset"
        >
          リセット
        </UButton>
      </div>
      <div class="my-4 flex flex-wrap items-center justify-between gap-2">
        <p
          role="status"
          class="text-sm text-muted"
        >
          <b class="text-lg text-highlighted">{{ theaterCount }}</b> 館
          <b class="ms-2 text-lg text-highlighted">{{ results.length }}</b> スクリーン
        </p>
        <UFieldGroup size="sm">
          <UButton
            v-for="mode in (['list', 'cards'] as const)"
            :key="mode"
            :icon="mode === 'list' ? 'i-lucide-list' : 'i-lucide-layout-grid'"
            color="neutral"
            :variant="layout === mode ? 'solid' : 'outline'"
            :aria-pressed="layout === mode"
            @click="layout = mode"
          >
            {{ mode === 'list' ? 'リスト' : 'カード' }}
          </UButton>
        </UFieldGroup>
      </div>
      <p
        v-if="!results.length"
        class="py-12 text-center"
      >
        該当するスクリーンがありません。検索条件を変更してください。
      </p>
      <div
        v-else
        class="overflow-auto as-list:rounded-xl as-list:border as-list:border-default"
      >
        <div
          aria-hidden="true"
          class="screen-row hidden bg-elevated px-4 py-3 text-sm font-bold as-list:grid"
        >
          <span>劇場</span><span>スクリーン</span><span>上映方式</span><span>正面スクリーン比率</span>
          <span>サイズ（m）</span><span>座席数</span><span>音響</span>
        </div>
        <ul class="grid grid-cols-[repeat(auto-fill,minmax(min(100%,350px),1fr))] gap-4 as-list:block">
          <li
            v-for="s in results.slice(0, limit)"
            :key="s.theater + '/' + s.room"
            class="screen-row grid grid-cols-2 gap-4 rounded-xl border border-default bg-default p-4 text-sm as-list:items-center as-list:rounded-none as-list:border-0 as-list:border-t as-list:py-3"
          >
            <div class="col-span-full border-b border-default pb-3 as-list:col-auto as-list:border-0 as-list:pb-0">
              <small class="mb-1 block text-xs text-muted">{{ s.prefecture }} · {{ s.group }}</small>
              <a
                :href="s.url"
                class="text-base font-bold text-highlighted hover:underline"
              >{{ s.theater }}</a>
            </div>
            <span><small>スクリーン</small>{{ s.room }}</span>
            <span>
              <small>上映方式</small>
              <UBadge
                :color="formatColor(s.format)"
                variant="subtle"
                class="whitespace-normal"
              >{{ s.format }}</UBadge>
            </span>
            <span><small>正面スクリーン比率</small>{{ s.ratio }}</span>
            <span><small>サイズ（m）</small>{{ s.size }}</span>
            <span><small>座席数</small>{{ s.seats }}</span>
            <span><small>音響</small>{{ s.audio }}</span>
          </li>
        </ul>
      </div>
      <div
        v-if="results.length > limit"
        :key="limit"
        ref="listEnd"
        aria-hidden="true"
        class="h-px"
      />
    </UContainer>
  </div>
</template>
