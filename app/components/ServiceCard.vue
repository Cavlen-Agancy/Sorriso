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
  wide?: boolean
}>()

const { t } = useI18n()
</script>

<template>
  <NuxtLink
    :to="to"
    class="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-paper transition-all duration-200 hover:border-brand-blue hover:shadow-lg card-hover-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue dark:border-white/10 dark:bg-surface dark:hover:border-accent dark:focus-visible:ring-accent"
  >
    <div
      class="relative w-full shrink-0 overflow-hidden bg-sand dark:bg-blue-900/60"
      :class="props.wide ? 'aspect-[16/9]' : 'aspect-[4/5]'"
    >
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
      <div v-else class="lp-service-fallback absolute inset-0 flex items-center justify-center">
        <span
          class="pointer-events-none absolute h-44 w-44 rounded-full border border-dashed border-brand-blue/20"
          aria-hidden="true"
        />
        <span
          class="pointer-events-none absolute h-28 w-28 rounded-full bg-paper/45"
          aria-hidden="true"
        />
        <span
          class="relative flex h-20 w-20 items-center justify-center rounded-full bg-paper/95 shadow-[0_18px_36px_-26px_rgba(15,35,48,0.65)] ring-1 ring-brand-blue/10"
        >
          <ServiceSectionIcon :section="props.section" class="h-10 w-10 text-brand-blue" />
        </span>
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
        <span>{{ t('home.nav.bookNow') }}</span>
        <span class="transition-transform duration-150 motion-safe:group-hover:translate-x-0.5" aria-hidden="true">&rarr;</span>
      </div>
    </div>
  </NuxtLink>
</template>
