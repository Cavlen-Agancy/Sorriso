<script setup lang="ts">

definePageMeta({ layout: 'home' })
import { AlertCircle } from 'lucide-vue-next'

const { t } = useI18n()
const localePath = useLocalePath()

useHead(() => ({ title: `${t('booking.failedTitle')} | ${t('brand.name')}` }))
</script>

<template>
  <div class="booking-s2 min-h-[75dvh] bg-paper px-4 py-12 text-ink dark:bg-bg dark:text-white sm:px-6 sm:py-16">
    <div class="mx-auto max-w-xl text-center">
      <div class="rounded-2xl border border-line bg-paper p-8 shadow-sm dark:border-white/10 dark:bg-surface sm:p-10">
        <div class="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950/50 dark:text-rose-300" aria-hidden="true">
          <AlertCircle class="h-7 w-7" />
        </div>
        <h1 class="font-heading text-3xl font-medium text-ink dark:text-white">{{ t('booking.failedTitle') }}</h1>
        <p class="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-muted dark:text-blue-100">{{ t('booking.failedText') }}</p>
        <NuxtLink :to="localePath('/services')" class="mt-7 inline-flex min-h-11 items-center rounded-full bg-brand-yellow px-8 text-xs font-bold uppercase tracking-wider text-ink shadow-sm transition hover:bg-yellow-600">
          {{ t('booking.pickNewSlot') }}
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
