<script setup lang="ts">
defineProps<{ label: string; shortLabel?: string; options: string[] }>()
const selected = defineModel<string[]>({ required: true })
</script>

<template>
  <USelect
    v-model="selected"
    :aria-label="label"
    :items="options"
    multiple
    class="min-h-11 min-w-0 cursor-pointer"
    :ui="{ placeholder: 'text-default' }"
    :color="selected.length ? 'primary' : 'neutral'"
    :variant="selected.length ? 'soft' : 'outline'"
  >
    <template v-if="selected.length === 1">
      {{ selected[0] }}
    </template>
    <template v-else>
      <span class="sm:hidden">{{ shortLabel ?? label }}</span>
      <span class="hidden sm:inline">{{ label }}</span>
      <span v-if="selected.length"> ({{ selected.length }})</span>
    </template>
  </USelect>
</template>
