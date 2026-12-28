<script setup lang="ts">
import { findArticle } from '~/data/articles'

definePageMeta({ layout: 'home' })
const { locale } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
const config = useRuntimeConfig()

const preview = computed(() => route.query.preview === '1')
const article = findArticle(String(route.params.slug))

// A draft is reachable only through an explicit preview link, and never indexed.
if (!article || (article.status === 'draft' && !preview.value)) {
  throw createError({ statusCode: 404, statusMessage: 'Article not found' })
}

const isAr = computed(() => locale.value === 'ar')
const title = computed(() => (isAr.value ? article!.titleAr : article!.titleEn))
const description = computed(() => (isAr.value ? article!.excerptAr : article!.excerptEn))
const body = computed(() => (isAr.value ? article!.bodyAr : article!.bodyEn))
const category = computed(() => (isAr.value ? article!.categoryAr : article!.categoryEn))

const disclaimer = computed(() =>
  isAr.value
    ? 'المحتوى ده للتوعية العامة بس، ومش بديل عن فحص أو استشارة طبيب الأسنان.'
    : 'This content is general education only and is not a substitute for an examination or advice from a dentist.',
)
const backLabel = computed(() => (isAr.value ? 'كل المقالات' : 'All articles'))

useSeoMeta({
  title: () => title.value,
  description: () => description.value,
  ogTitle: () => title.value,
  ogDescription: () => description.value,
  ogType: 'article',
  twitterCard: 'summary_large_image',
  robots: () => (article!.status === 'draft' ? 'noindex, follow' : 'index, follow'),
})

useHead(() => ({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: title.value,
        description: description.value,
        inLanguage: isAr.value ? 'ar' : 'en',
        datePublished: article!.publishedAt,
        author: { '@type': 'Organization', name: isAr.value ? 'عيادات سوريسو لطب الأسنان' : 'Sorriso Dental Clinics' },
        publisher: { '@type': 'Organization', name: isAr.value ? 'عيادات سوريسو لطب الأسنان' : 'Sorriso Dental Clinics' },
        mainEntityOfPage: `${config.public.siteUrl}${route.fullPath}`,
      }),
    },
  ],
}))
</script>

<template>
  <article v-if="article" class="post">
    <NuxtLink class="post-back" :to="localePath('/articles')">← {{ backLabel }}</NuxtLink>
    <p v-if="article.status === 'draft'" class="post-draft">
      مسودة للمراجعة — مش منشورة. / Draft under review — not published.
    </p>
    <span class="post-tag">{{ category }}</span>
    <h1 class="post-title">{{ title }}</h1>
    <p class="post-excerpt">{{ description }}</p>
    <div class="post-body">
      <p v-for="(para, index) in body" :key="index">{{ para }}</p>
    </div>
    <p class="post-note">{{ disclaimer }}</p>
    <NuxtLink class="post-cta" :to="localePath('/booking')">{{ isAr ? 'احجز موعدك' : 'Book your visit' }}</NuxtLink>
  </article>
</template>

<style scoped>
.post { max-width: 760px; margin: 0 auto; padding: clamp(28px, 5vw, 64px) 18px clamp(48px, 7vw, 88px); background: #F6F0E3; min-height: 60vh; }
.post-back { display: inline-block; margin-bottom: 18px; font-size: 13px; font-weight: 700; color: #246C95; text-decoration: none; }
.post-draft { margin: 0 0 16px; padding: 10px 14px; border-radius: 12px; background: #FCCE0C; color: #0F2330; font-size: 12.5px; font-weight: 700; }
.post-tag { display: inline-block; font-size: 11px; font-weight: 700; letter-spacing: .06em; color: #246C95; background: rgba(36, 108, 149, .1); padding: 4px 10px; border-radius: 999px; }
.post-title { margin: 12px 0 0; font-size: clamp(26px, 4vw, 40px); line-height: 1.25; font-weight: 800; color: #0F2330; }
.post-excerpt { margin: 14px 0 0; font-size: 16px; line-height: 1.8; color: #4A5D6B; font-weight: 600; }
.post-body { margin-top: 24px; }
.post-body p { margin: 0 0 16px; font-size: 15.5px; line-height: 1.9; color: #24313A; }
.post-note { margin: 26px 0 0; padding: 14px 16px; border-inline-start: 3px solid #246C95; background: #FFFCF5; border-radius: 12px; font-size: 13px; line-height: 1.7; color: #4A5D6B; }
.post-cta { display: inline-block; margin-top: 22px; padding: 12px 22px; border-radius: 999px; background: #FCCE0C; color: #0F2330; font-weight: 800; text-decoration: none; }
</style>
