<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

const route = useRoute()
const isEn = computed(() => route.path.startsWith('/en'))
const dir = computed(() => (isEn.value ? 'ltr' : 'rtl'))

const COPY = {
  ar: {
    code: '404',
    title: 'الصفحة غير موجودة',
    body: 'الرابط اللي فتحته مش موجود أو اتغيّر. تقدر ترجع للرئيسية أو تحجز موعدك من هنا.',
    home: 'الرئيسية',
    book: 'احجز موعدك',
  },
  en: {
    code: '404',
    title: 'Page not found',
    body: 'The link you opened does not exist or has moved. You can go back to the home page or book your visit from here.',
    home: 'Home',
    book: 'Book an appointment',
  },
}

const copy = computed(() => (isEn.value ? COPY.en : COPY.ar))
const statusCode = computed(() => props.error?.statusCode ?? 404)

useHead({
  title: () => `${statusCode.value} · ${copy.value.title}`,
  htmlAttrs: { lang: () => (isEn.value ? 'en' : 'ar'), dir: () => dir.value },
})
</script>

<template>
  <div class="nf" :dir="dir">
    <div class="nf-card">
      <img src="/brand/logo.png" alt="Sorriso Clinics" class="nf-logo" width="354" height="96" decoding="async">
      <p class="nf-code">{{ statusCode }}</p>
      <h1 class="nf-title">{{ copy.title }}</h1>
      <p class="nf-body">{{ copy.body }}</p>
      <div class="nf-actions">
        <NuxtLink class="nf-btn nf-btn--primary" :to="isEn ? '/en' : '/'">{{ copy.home }}</NuxtLink>
        <NuxtLink class="nf-btn" :to="isEn ? '/en/booking' : '/booking'">{{ copy.book }}</NuxtLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.nf {
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 24px;
  background: #FFFCF5;
  font-family: Cairo, system-ui, -apple-system, "Segoe UI", sans-serif;
}
.nf-card {
  width: 100%;
  max-width: 460px;
  background: #fff;
  border: 1px solid #E6DFCF;
  border-radius: 20px;
  padding: 32px 28px;
  text-align: center;
  box-shadow: 0 20px 50px -40px rgba(15, 35, 48, .45);
}
.nf-logo { width: 132px; height: auto; margin: 0 auto 18px; display: block; }
.nf-code { font-size: 44px; font-weight: 700; color: #123A52; line-height: 1; margin: 0 0 10px; letter-spacing: .02em; }
.nf-title { font-size: 20px; font-weight: 700; color: #0F2330; margin: 0 0 8px; }
.nf-body { font-size: 14.5px; line-height: 1.8; color: #4A5D6B; margin: 0 0 22px; }
.nf-actions { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
.nf-btn {
  display: inline-flex; align-items: center; justify-content: center;
  height: 44px; padding: 0 20px; border-radius: 12px;
  border: 1px solid #E6DFCF; background: #fff; color: #123A52;
  font-size: 14px; font-weight: 700; text-decoration: none;
}
.nf-btn--primary { background: #123A52; border-color: #123A52; color: #fff; }
.nf-btn:hover { filter: brightness(.97); }
</style>
