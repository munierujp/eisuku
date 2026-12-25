<script setup lang="ts">
const color = useColorMode()
const modes = [
  { value: 'light', name: 'ライト', icon: 'i-lucide-sun' },
  { value: 'dark', name: 'ダーク', icon: 'i-lucide-moon' },
  { value: 'system', name: '端末に合わせる', icon: 'i-lucide-monitor' },
]
const current = computed(() => modes.find(mode => mode.value === color.preference) ?? modes[2]!)
const open = ref(false)
const root = useTemplateRef('root')
const trigger = useTemplateRef('trigger')
const menu = useTemplateRef('menu')

function close() {
  open.value = false
  trigger.value?.focus({ preventScroll: true })
}

async function focusItem(index: number) {
  open.value = true
  await nextTick()
  menu.value?.querySelectorAll('button')[(index + modes.length) % modes.length]?.focus()
}

function outside(event: Event) {
  if (!root.value?.contains(event.target as Node)) open.value = false
}

onMounted(() => {
  document.addEventListener('pointerdown', outside)
  document.addEventListener('focusin', outside)
})
onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', outside)
  document.removeEventListener('focusin', outside)
})
</script>

<template>
  <div
    id="theme"
    ref="root"
    @keydown.esc="close"
  >
    <button
      id="theme-toggle"
      ref="trigger"
      type="button"
      aria-haspopup="menu"
      :aria-expanded="open"
      aria-controls="theme-menu"
      :aria-label="'表示テーマを変更（現在は' + current.name + '）'"
      title="表示テーマを変更"
      @click="open ? close() : focusItem(modes.indexOf(current))"
      @keydown.down.prevent="focusItem(0)"
      @keydown.up.prevent="focusItem(-1)"
    >
      <UIcon
        :name="current.icon"
        mode="svg"
        class="size-5"
      />
    </button>
    <div
      id="theme-menu"
      ref="menu"
      role="menu"
      aria-label="表示テーマ"
      :hidden="!open"
    >
      <button
        v-for="(mode, i) in modes"
        :key="mode.value"
        type="button"
        role="menuitemradio"
        tabindex="-1"
        :value="mode.value"
        :aria-checked="mode === current"
        @click="color.preference = mode.value; close()"
        @keydown.down.prevent="focusItem(i + 1)"
        @keydown.up.prevent="focusItem(i - 1)"
        @keydown.home.prevent="focusItem(0)"
        @keydown.end.prevent="focusItem(-1)"
      >
        <UIcon
          :name="mode.icon"
          mode="svg"
          class="size-5"
        />
        {{ mode.name }}
      </button>
    </div>
  </div>
</template>
