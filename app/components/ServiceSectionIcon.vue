<script setup lang="ts">
import { HeartHandshake, ShieldCheck, Smile, Sparkles } from 'lucide-vue-next'

const props = defineProps<{
  section?: string | null
}>()

const ICON_BY_SECTION = {
  DAMEN: Smile,
  HERREN: ShieldCheck,
  KINDER: HeartHandshake,
  KOSMETIK: Sparkles,
} as const

const iconComponent = computed(() => {
  const key = String(props.section || '').toUpperCase() as keyof typeof ICON_BY_SECTION
  return ICON_BY_SECTION[key] || Smile
})
</script>

<template>
  <component :is="iconComponent" :stroke-width="1.5" aria-hidden="true" v-bind="$attrs" />
</template>
