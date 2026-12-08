<script setup lang="ts">
import {
  RotateCcw,
  Search,
  X,
} from 'lucide-vue-next'
import { SERVICE_SECTIONS } from '~~/shared/booking'

definePageMeta({ layout: 'home' })

const { t, te, locale } = useI18n()
const localePath = useLocalePath()

function serviceDisplayName(srv: any): string {
  const fallback = srv?.name || ''
  if (locale.value === 'en' && srv?.nameEn) return srv.nameEn
  const slug = srv?.slug || ''
  if (slug) {
    const key = `serviceNames.${slug}`
    try {
      if (te(key)) {
        const translated = t(key)
        if (translated && translated !== key) return translated
      }
    }
    catch { /* fallback to DB name */ }
  }
  return fallback
}

function serviceDescription(srv: any): string {
  if (locale.value === 'en' && srv?.descriptionEn) return srv.descriptionEn
  return srv?.description || srv?.descriptionEn || ''
}

const { trackViewContent } = useMetaEvents()

onMounted(() => {
  trackViewContent({ content_name: 'Services Catalog' })
})

const siteSeo = await useSiteSeo()

useHead(() => {
  const pageName = t('services.pageTitle')
  const title = applySeoTitle(
    siteSeo.value?.titleTemplateAr,
    pageName,
    `${pageName} | ${t('brand.name')}`,
  )
  const description = t('services.pageSubtitle')
  return {
    title,
    meta: [
      { name: 'description', content: description },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
    ],
  }
})

const { data: services } = await useAsyncData('services-list', () =>
  $fetch<any[]>('/api/services').then(v => v ?? []),
)

const searchQuery = ref('')

function gridClass(count: number): string {
  if (count <= 1) return 'grid-cols-1 max-w-[420px]'
  if (count === 2) return 'grid-cols-1 sm:grid-cols-2'
  if (count === 3) return 'grid-cols-2 md:grid-cols-3'
  return 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
}

function sectionTitle(section: string): string {
  const key = `serviceSections.${section}`
  try {
    if (te(key)) {
      const translated = t(key)
      if (translated && translated !== key) return translated
    }
  }
  catch { /* fallback below */ }
  return section.charAt(0) + section.slice(1).toLowerCase()
}

const grouped = computed(() => SERVICE_SECTIONS.map(section => ({
  section,
  items: (services.value || [])
    .filter((srv: any) => srv.section === section)
    .filter((srv: any) => {
      if (!searchQuery.value.trim()) return true
      const q = searchQuery.value.toLowerCase().trim()
      return (srv.name || '').toLowerCase().includes(q)
        || serviceDisplayName(srv).toLowerCase().includes(q)
        || serviceDescription(srv).toLowerCase().includes(q)
        || sectionTitle(section).toLowerCase().includes(q)
    })
    .sort((a: any, b: any) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
})))

const totalMatches = computed(() => grouped.value.reduce((acc, g) => acc + g.items.length, 0))
const hasResults = computed(() => totalMatches.value > 0)
const tabSections = computed(() => grouped.value.filter(g => g.items.length > 0))

function clearFilters() {
  searchQuery.value = ''
}

const activeSection = ref('')
function syncActiveFromScroll() {
  if (typeof window === 'undefined') return
  const y = window.scrollY + 150
  let current = ''
  for (const g of tabSections.value) {
    const el = document.getElementById(g.section)
    if (el && (el as HTMLElement).offsetTop <= y) current = g.section
  }
  if (current) activeSection.value = current
  else if (tabSections.value[0]) activeSection.value = tabSections.value[0].section
}

onMounted(() => {
  syncActiveFromScroll()
  window.addEventListener('scroll', syncActiveFromScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', syncActiveFromScroll)
})
</script>

<template>
  <div class="min-h-[100dvh] bg-paper text-ink selection:bg-accent selection:text-on-accent dark:bg-bg dark:text-white">
    <!-- Editorial Header Panel -->
    <section class="mx-auto max-w-7xl px-4 pb-5 pt-6 sm:px-6 sm:pt-8 lg:px-8">
      <div class="rounded-2xl border border-line bg-gradient-to-br from-blue-50 via-paper to-sand/70 p-6 text-start shadow-xs dark:border-white/10 dark:from-blue-900/70 dark:via-surface dark:to-blue-900/40 sm:rounded-3xl sm:p-10 lg:p-12">
        <nav class="mb-4 flex items-center gap-1.5 text-xs font-medium text-ink-muted dark:text-blue-100/80" aria-label="Breadcrumb">
          <NuxtLink :to="localePath('/')" class="transition-colors hover:text-brand-blue dark:hover:text-accent">{{ t('nav.home') }}</NuxtLink>
          <span class="text-ink-muted/50 dark:text-blue-100/40" aria-hidden="true">/</span>
          <span class="font-semibold text-ink dark:text-white" aria-current="page">{{ t('nav.services') }}</span>
        </nav>

        <div class="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 class="font-heading text-4xl font-medium leading-[1.08] tracking-tight text-ink text-balance dark:text-white sm:text-5xl">
              {{ t('services.pageTitle') }} <em class="italic text-brand-blue dark:text-accent">{{ t('services.pageTitleAccent') }}</em>
            </h1>
            <p class="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted text-pretty dark:text-blue-100 sm:text-base">
              {{ t('services.pageSubtitle') }}
            </p>
          </div>

          <div class="w-full lg:max-w-sm">
            <label for="services-search" class="sr-only">{{ t('services.searchLabel') }}</label>
            <div class="relative flex items-center">
              <Search class="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted dark:text-blue-100/70" aria-hidden="true" />
              <input
                id="services-search"
                v-model="searchQuery"
                type="search"
                :placeholder="t('services.searchPlaceholder')"
                class="h-12 w-full rounded-full border border-line bg-paper ps-10 pe-11 text-sm text-ink shadow-xs transition-colors placeholder:text-ink-muted/70 focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/20 dark:border-white/15 dark:bg-bg dark:text-white dark:placeholder:text-blue-100/50 dark:focus:border-accent"
              />
              <button
                v-if="searchQuery"
                type="button"
                class="absolute end-1 flex h-11 w-11 items-center justify-center rounded-full text-ink-muted transition-colors hover:text-ink dark:text-blue-100/70 dark:hover:text-white"
                :aria-label="t('common.clearSearch')"
                @click="clearFilters"
              >
                <X class="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Sticky Category Tab Bar -->
    <div
      v-if="tabSections.length"
      class="sticky z-30 border-b border-line bg-paper/95 backdrop-blur-md dark:border-white/10 dark:bg-bg/95 [top:4.5rem]"
    >
      <div class="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <nav
          class="flex gap-6 overflow-x-auto snap-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          :aria-label="t('home.servicesTitle') + ' ' + t('home.servicesTitleAccent')"
        >
          <a
            v-for="g in tabSections"
            :key="g.section"
            :href="'#' + g.section"
            class="inline-flex min-h-12 snap-start items-center gap-2 whitespace-nowrap border-b-2 py-3 text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
            :class="activeSection === g.section
              ? '-mb-px border-brand-blue font-bold text-brand-blue dark:border-accent dark:text-accent'
              : 'border-transparent text-ink-muted hover:text-ink dark:text-blue-100/75 dark:hover:text-white'"
            @click="activeSection = g.section"
          >
            <span>{{ sectionTitle(g.section) }}</span>
            <span class="rounded-full bg-sand px-2 py-0.5 text-[10px] font-semibold tabular-nums text-ink-muted dark:bg-surface dark:text-blue-100/80">
              {{ g.items.length }}
            </span>
          </a>
        </nav>

        <span v-if="searchQuery.trim()" class="hidden shrink-0 text-xs font-medium text-ink-muted dark:text-blue-100/80 sm:inline">
          {{ t('services.matchesCount', { n: totalMatches }) }}
        </span>
      </div>
    </div>

    <!-- Services Content -->
    <section class="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div v-if="hasResults" class="space-y-14">
        <template v-for="group in grouped" :key="group.section">
          <section v-if="group.items.length" :id="group.section" :aria-label="group.section" class="scroll-mt-36">
            <div class="mb-6 border-b border-line pb-3 dark:border-white/10">
              <h2 class="font-heading text-3xl font-medium text-ink text-balance dark:text-white sm:text-4xl">
                {{ sectionTitle(group.section) }}
              </h2>
              <span class="mt-1.5 inline-flex items-center rounded-full bg-sand px-2.5 py-0.5 text-[12px] font-semibold text-ink-muted dark:bg-surface dark:text-blue-100/75">
                {{ t('services.sectionCount', { n: group.items.length }) }}
              </span>
            </div>
            <div class="grid auto-rows-fr items-stretch gap-3.5 md:gap-5" :class="gridClass(group.items.length)">
              <ServiceCard
                v-for="srv in group.items"
                :key="srv.id"
                :section="srv.section || group.section"
                :name="serviceDisplayName(srv)"
                :description="serviceDescription(srv)"
                :cover="srv.coverImagePath || null"
                :duration-min="Number(srv.durationMin || 0)"
                :needs-duration-review="srv.needsDurationReview !== false"
                :to="localePath(`/booking/${srv.slug}`)"
                :wide="group.items.length <= 2"
              />
            </div>
          </section>
        </template>
      </div>

      <!-- Empty State -->
      <div
        v-else
        class="rounded-2xl border border-line bg-sand/50 p-12 text-center shadow-xs dark:border-white/10 dark:bg-surface sm:p-16"
      >
        <div class="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue dark:bg-accent/15 dark:text-accent">
          <Search class="h-7 w-7" aria-hidden="true" />
        </div>
        <h3 class="font-heading text-2xl font-medium text-ink dark:text-white sm:text-3xl">
          {{ services?.length ? t('services.emptyNoMatchTitle') : t('services.emptyNoneTitle') }}
        </h3>
        <p class="mx-auto mt-2 max-w-sm text-sm text-ink-muted dark:text-blue-100/80">
          {{ services?.length ? t('services.emptyNoMatchBody') : t('services.emptyNoneBody') }}
        </p>
        <button
          v-if="services?.length"
          type="button"
          class="mt-6 inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-brand-yellow px-7 text-xs font-bold uppercase tracking-wider text-ink shadow-xs transition hover:bg-yellow-600 active:scale-[0.98] sm:text-sm"
          @click="clearFilters"
        >
          <RotateCcw class="h-4 w-4" aria-hidden="true" />
          <span>{{ t('services.viewAll') }}</span>
        </button>
      </div>
    </section>

    <div class="h-[80px] md:hidden" aria-hidden="true" />
  </div>
</template>
