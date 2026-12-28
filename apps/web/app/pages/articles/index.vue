<script setup lang="ts">
import { ARTICLES, PUBLISHED_ARTICLES } from '~/data/articles'

definePageMeta({ layout: 'home' })
const { t, locale } = useI18n()
const localePath = useLocalePath()
const route = useRoute()

/** Drafts stay invisible until the clinic's dentist approves them. */
const preview = computed(() => route.query.preview === '1')
const list = computed(() => (preview.value ? ARTICLES : PUBLISHED_ARTICLES))

const copy = computed(() =>
  locale.value === 'ar'
    ? {
        kicker: 'مقالات طبية',
        title: 'مقالات عن صحة الفم والأسنان',
        lead: 'معلومات عامة ومبسطة تساعدك تفهم أكتر عن أسنانك ولثتك، وإمتى تحتاج تزور الطبيب.',
        empty: 'أول المقالات هتظهر هنا بعد مراجعة فريق العيادة. لحد ما تجهز، تقدر تحجز موعدك في أي وقت.',
        read: 'دقيقة قراءة',
        cta: 'احجز موعدك',
        back: 'رجوع للرئيسية',
      }
    : {
        kicker: 'Articles',
        title: 'Articles on teeth and gum health',
        lead: 'Plain, general information to help you understand your teeth and gums, and know when a visit is worth it.',
        empty: 'The first articles will appear here once the clinic has reviewed them. Until then you can book a visit any time.',
        read: 'min read',
        cta: 'Book your visit',
        back: 'Back to home',
      },
)

const seoTitle = computed(() => copy.value.title)
const seoDescription = computed(() => copy.value.lead)

useSeoMeta({
  title: () => seoTitle.value,
  description: () => seoDescription.value,
  ogTitle: () => seoTitle.value,
  ogDescription: () => seoDescription.value,
  ogType: 'website',
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <div class="art">
    <header class="art-head">
      <span class="art-kicker">{{ copy.kicker }}</span>
      <h1 class="art-title">{{ copy.title }}</h1>
      <p class="art-lead">{{ copy.lead }}</p>
    </header>

    <p v-if="preview" class="art-preview">وضع المعاينة: المقالات دي مسودات لسه بتراجع. / Preview mode: these are drafts under review.</p>

    <div v-if="list.length" class="art-grid">
      <NuxtLink v-for="item in list" :key="item.slug" class="art-card" :to="localePath(`/articles/${item.slug}`) + (preview ? '?preview=1' : '')">
        <span class="art-tag">{{ locale === 'ar' ? item.categoryAr : item.categoryEn }}</span>
        <h2 class="art-card-title">{{ locale === 'ar' ? item.titleAr : item.titleEn }}</h2>
        <p class="art-card-excerpt">{{ locale === 'ar' ? item.excerptAr : item.excerptEn }}</p>
        <span class="art-meta">{{ item.readingMinutes }} {{ copy.read }}</span>
      </NuxtLink>
    </div>

    <div v-else class="art-empty">
      <p>{{ copy.empty }}</p>
      <NuxtLink class="art-cta" :to="localePath('/booking')">{{ copy.cta }}</NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.art { background: #F6F0E3; padding: clamp(28px, 5vw, 64px) 16px clamp(48px, 7vw, 88px); min-height: 60vh; }
.art-head { max-width: 760px; margin: 0 auto clamp(24px, 4vw, 40px); text-align: center; }
.art-kicker { display: inline-block; font-size: 11.5px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; color: #246C95; }
.art-title { margin: 10px 0 0; font-size: clamp(26px, 4vw, 42px); line-height: 1.2; font-weight: 800; color: #0F2330; }
.art-lead { margin: 12px auto 0; max-width: 56ch; font-size: 15px; line-height: 1.75; color: #4A5D6B; }
.art-preview { max-width: 880px; margin: 0 auto 18px; padding: 10px 14px; border-radius: 12px; background: #FCCE0C; color: #0F2330; font-size: 12.5px; font-weight: 700; }
.art-grid { max-width: 1040px; margin: 0 auto; display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 18px; }
.art-card { display: flex; flex-direction: column; gap: 10px; padding: 22px; background: #FFFCF5; border: 1px solid #E6DFCF; border-radius: 18px; text-decoration: none; transition: border-color .15s ease, transform .15s ease; }
.art-card:hover { border-color: #246C95; transform: translateY(-2px); }
.art-tag { align-self: flex-start; font-size: 11px; font-weight: 700; letter-spacing: .06em; color: #246C95; background: rgba(36, 108, 149, .1); padding: 4px 10px; border-radius: 999px; }
.art-card-title { margin: 0; font-size: 18px; line-height: 1.45; font-weight: 800; color: #123A52; }
.art-card-excerpt { margin: 0; font-size: 13.5px; line-height: 1.7; color: #4A5D6B; }
.art-meta { margin-top: auto; font-size: 12px; font-weight: 600; color: #7A8A96; }
.art-empty { max-width: 640px; margin: 0 auto; padding: 28px; text-align: center; background: #FFFCF5; border: 1px solid #E6DFCF; border-radius: 18px; }
.art-empty p { margin: 0 0 16px; font-size: 14.5px; line-height: 1.8; color: #4A5D6B; }
.art-cta { display: inline-block; padding: 12px 22px; border-radius: 999px; background: #FCCE0C; color: #0F2330; font-weight: 800; text-decoration: none; }
</style>
