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
  <div>
    <section class="page-hero">
      <div class="shell">
        <span class="kicker">{{ t('s2.services_kicker') }}</span>
        <h1>{{ t('s2.services_title') }}</h1>
        <p class="lead">{{ t('s2.services_intro') }}</p>
        <div class="svc-search">
          <label for="services-search" class="sr-only">{{ t('services.searchLabel') }}</label>
          <input
            id="services-search"
            v-model="searchQuery"
            type="search"
            :placeholder="t('services.searchPlaceholder')"
          >
          <button v-if="searchQuery" type="button" class="btn btn-outline" @click="clearFilters">
            {{ t('services.clearFilters') || 'مسح' }}
          </button>
        </div>
      </div>
    </section>

    <section v-if="hasResults" class="section rule section--flush">
      <div class="shell">
        <div v-for="group in tabSections" :id="group.section" :key="group.section" class="svc-section">
          <h2 class="svc-section-title">{{ sectionTitle(group.section) }}</h2>
          <div class="svc-grid">
            <article v-for="srv in group.items" :id="srv.slug" :key="srv.slug" class="svc">
              <span class="svc-num">{{ String(srv.sortOrder || 1).padStart(2, '0') }}</span>
              <div>
                <h3>{{ serviceDisplayName(srv) }}</h3>
                <p v-if="serviceDescription(srv)">{{ serviceDescription(srv) }}</p>
                <NuxtLink class="link-arrow svc-book" :to="`/booking/${srv.slug}`">{{ t('s2.cta') }}</NuxtLink>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>

    <section v-else class="section rule">
      <div class="shell svc-empty">
        <p>{{ t('services.noResults') || 'لا توجد نتائج' }}</p>
        <button type="button" class="btn btn-primary" @click="clearFilters">{{ t('services.clearFilters') || 'مسح' }}</button>
      </div>
    </section>

    <S2BookingBand />
  </div>
</template>
