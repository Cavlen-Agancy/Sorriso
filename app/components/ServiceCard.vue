<script setup lang="ts">
import { ArrowUpRight, Clock } from 'lucide-vue-next'

const props = defineProps<{
  section: string
  name: string
  description?: string | null
  cover?: string | null
  durationMin: number
  needsDurationReview: boolean
  to: string | Record<string, unknown>
}>()

const { t } = useI18n()
</script>

<template>
  <NuxtLink
    :to="to"
    class="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-paper transition-all duration-200 hover:border-brand-blue hover:shadow-lg card-hover-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue dark:border-white/10 dark:bg-surface dark:hover:border-accent dark:focus-visible:ring-accent"
  >
    <div class="relative aspect-[4/5] w-full shrink-0 overflow-hidden bg-sand dark:bg-blue-900/60">
      <img
        v-if="props.cover"
        :src="props.cover"
        :alt="props.name"
        loading="lazy"
        decoding="async"
        width="800"
        height="1000"
        class="absolute inset-0 h-full w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
        draggable="false"
      />
      <div v-else class="absolute inset-0 flex flex-col items-center justify-center gap-2 text-brand-blue/65 dark:text-blue-100/70">
        <div class="flex h-16 w-16 items-center justify-center rounded-full border border-brand-blue/15 bg-paper/80 shadow-xs dark:border-white/10 dark:bg-bg/50">
          <ServiceSectionIcon :section="props.section" class="h-8 w-8" />
        </div>
      </div>

      <span
        v-if="!props.needsDurationReview && props.durationMin > 0"
        class="absolute start-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full border border-white/20 bg-blue-900/80 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-white backdrop-blur-sm"
      >
        <Clock class="h-3 w-3 text-brand-yellow" aria-hidden="true" />
        <span>{{ props.durationMin }} {{ t('services.minutes') }}</span>
      </span>

      <span class="absolute end-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-line/60 bg-paper/90 text-ink shadow-xs backdrop-blur-sm transition-colors duration-150 group-hover:border-brand-yellow group-hover:bg-brand-yellow dark:border-white/15 dark:bg-bg/85 dark:text-white dark:group-hover:text-ink">
        <ArrowUpRight
          class="h-4 w-4 transition-transform duration-150 motion-safe:group-hover:translate-x-[1px] motion-safe:group-hover:-translate-y-[1px]"
          :stroke-width="1.75"
          aria-hidden="true"
        />
      </span>
    </div>

    <div class="flex min-w-0 flex-1 flex-col p-3.5 sm:p-4">
      <h3 class="font-heading text-lg font-medium leading-snug text-ink line-clamp-2 [overflow-wrap:anywhere] text-balance transition-colors group-hover:text-brand-blue dark:text-white dark:group-hover:text-accent sm:text-xl">
        {{ props.name }}
      </h3>
      <p
        v-if="props.description"
        class="mt-1.5 hidden text-xs leading-relaxed text-ink-muted line-clamp-2 dark:text-blue-100/80 sm:block"
      >
        {{ props.description }}
      </p>

      <div class="mt-auto flex items-center justify-between border-t border-line/60 pt-3 text-xs font-semibold text-brand-blue dark:border-white/10 dark:text-accent">
        <span>Book Appointment</span>
        <span class="transition-transform duration-150 motion-safe:group-hover:translate-x-0.5" aria-hidden="true">&rarr;</span>
      </div>
    </div>
  </NuxtLink>
</template>
