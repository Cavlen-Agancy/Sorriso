<script setup lang="ts">
import { ArrowLeft, Calendar } from 'lucide-vue-next'

const props = defineProps<{
  error: {
    statusCode?: number
    statusMessage?: string
    message?: string
  } | null
}>()

const isNotFound = computed(() => props.error?.statusCode === 404)

function handleClearError() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <div class="flex min-h-[100dvh] flex-col items-center justify-center bg-paper px-4 py-16 text-ink dark:bg-bg dark:text-white">
    <div class="w-full max-w-md rounded-2xl border border-line bg-sand/40 p-8 text-center shadow-sm dark:border-white/10 dark:bg-surface">
      <div class="mx-auto mb-5 inline-flex h-14 w-14 items-center justify-center rounded-full bg-brand-blue/10 font-heading text-xl font-semibold text-brand-blue dark:bg-brand-yellow/15 dark:text-brand-yellow">
        {{ props.error?.statusCode || 500 }}
      </div>
      <h1 class="font-heading text-3xl font-medium tracking-tight text-ink dark:text-white sm:text-4xl">
        {{ isNotFound ? 'Page not found' : 'Something went wrong' }}
      </h1>
      <p class="mt-3 text-sm leading-relaxed text-ink-muted dark:text-blue-100">
        {{ isNotFound
          ? 'The page you requested may have moved or is no longer available.'
          : 'An unexpected error occurred. Please return home or book an appointment directly.' }}
      </p>
      <div class="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <button
          type="button"
          class="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-brand-yellow px-6 text-xs font-bold uppercase tracking-wider text-ink transition hover:bg-yellow-600 active:scale-[0.98]"
          @click="handleClearError"
        >
          <ArrowLeft class="h-4 w-4" aria-hidden="true" />
          <span>Back to home</span>
        </button>
        <NuxtLink
          to="/services"
          class="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line bg-paper px-6 text-xs font-semibold uppercase tracking-wider text-ink transition hover:border-brand-blue dark:border-white/15 dark:bg-bg dark:text-white"
        >
          <Calendar class="h-4 w-4" aria-hidden="true" />
          <span>Book appointment</span>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
