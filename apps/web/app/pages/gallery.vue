<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { CLINIC_PHOTOS, CLINIC_VIDEOS, photoSrcset } from '~/data/gallery'

definePageMeta({ layout: 'home' })

const { t, locale } = useI18n()
const localePath = useLocalePath()

const copy = computed(() =>
  locale.value === 'ar'
    ? {
        title: 'صور وفيديوهات العيادة',
        description:
          'صور من داخل عيادات سوريسو بالشيخ زايد: الاستقبال، غرف الكشف، والتعقيم، وفيديوهات من داخل العيادة.',
        cta: 'احجز موعدك',
      }
    : {
        title: 'Photos and videos of the clinic',
        description:
          'Photos from inside Sorriso Dental Clinics in Sheikh Zayed: reception, treatment rooms and sterilization, plus videos from inside the clinic.',
        cta: 'Book an appointment',
      },
)

useSeoMeta({
  title: () => copy.value.title,
  description: () => copy.value.description,
  ogTitle: () => copy.value.title,
  ogDescription: () => copy.value.description,
  twitterCard: 'summary_large_image',
})

const photos = CLINIC_PHOTOS
const videos = CLINIC_VIDEOS

const openIndex = ref(-1)
const isOpen = computed(() => openIndex.value >= 0)
const active = computed(() => (isOpen.value ? photos[openIndex.value] : null))

function open(i: number) {
  openIndex.value = i
}
function close() {
  openIndex.value = -1
}
function next() {
  if (!isOpen.value) return
  openIndex.value = (openIndex.value + 1) % photos.length
}
function prev() {
  if (!isOpen.value) return
  openIndex.value = (openIndex.value - 1 + photos.length) % photos.length
}
function onKey(e: KeyboardEvent) {
  if (!isOpen.value) return
  if (e.key === 'Escape') close()
  else if (e.key === 'ArrowRight') next()
  else if (e.key === 'ArrowLeft') prev()
}

watch(isOpen, (v) => {
  if (import.meta.client) document.documentElement.style.overflow = v ? 'hidden' : ''
})

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  if (import.meta.client) document.documentElement.style.overflow = ''
})
</script>

<template>
  <div>
    <S2PageHero
      :kicker="t('s2.gallery_kicker')"
      :title="t('s2.gallery_title')"
      :lead="t('s2.gallery_lead')"
    />

    <section class="section">
      <div class="shell">
        <h2 class="gal-head">{{ t('s2.gallery_photos_head') }}</h2>
        <p class="gal-hint">{{ t('s2.gallery_hint') }}</p>

        <ul class="gal-grid">
          <li v-for="(photo, i) in photos" :key="photo.src" class="gal-item" :class="{ 'gal-item--hero': i === 0 }">
            <button type="button" class="gal-btn" @click="open(i)">
              <img
                :src="photo.src"
                :srcset="photoSrcset(photo)"
                :sizes="i === 0 ? '(max-width: 900px) 92vw, 1240px' : '(max-width: 900px) 92vw, 620px'"
                :width="photo.width"
                :height="photo.height"
                :alt="t(`s2.${photo.captionKey}`)"
                loading="lazy"
                decoding="async"
              >
              <span class="gal-cap">{{ t(`s2.${photo.captionKey}`) }}</span>
            </button>
          </li>
        </ul>

        <template v-if="videos.length">
          <h2 class="gal-head gal-head--videos">{{ t('s2.gallery_videos_head') }}</h2>
          <ul class="gal-videos">
            <li v-for="(video, vi) in videos" :key="video.src" class="gal-video" :class="{ 'gal-video--hero': vi === 0 }">
              <video
                :poster="video.poster"
                :width="video.width"
                :height="video.height"
                controls
                preload="none"
                playsinline
              >
                <source :src="video.src" :type="video.mime || 'video/mp4'">
              </video>
              <span class="gal-cap">{{ locale === 'ar' ? video.captionAr : video.captionEn }}</span>
            </li>
          </ul>
        </template>

        <p class="gal-cta">
          <NuxtLink class="btn btn-primary" :to="localePath('/booking')">{{ copy.cta }}</NuxtLink>
        </p>
      </div>
    </section>

    <Teleport to="body">
      <div v-if="isOpen && active" class="gal-lb" role="dialog" aria-modal="true" :aria-label="t('s2.gallery_title')" @click.self="close">
        <button type="button" class="gal-lb__close" :aria-label="t('s2.gallery_close')" @click="close">×</button>
        <button type="button" class="gal-lb__nav gal-lb__nav--prev" :aria-label="t('s2.gallery_prev')" @click="prev">‹</button>
        <figure class="gal-lb__fig">
          <img :src="active.src" :width="active.width" :height="active.height" :alt="t(`s2.${active.captionKey}`)">
          <figcaption>
            <span>{{ t(`s2.${active.captionKey}`) }}</span>
            <bdi dir="ltr">{{ openIndex + 1 }} / {{ photos.length }}</bdi>
          </figcaption>
        </figure>
        <button type="button" class="gal-lb__nav gal-lb__nav--next" :aria-label="t('s2.gallery_next')" @click="next">›</button>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.gal-head { font-size: 22px; font-weight: 700; color: var(--s2-ink, #0F2330); margin: 0 0 6px; }
.gal-head--videos { margin-top: 40px; }
.gal-hint { font-size: 13.5px; color: var(--s2-body, #43555F); margin: 0 0 20px; }

.gal-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; list-style: none; margin: 0; padding: 0; }
.gal-item { margin: 0; min-width: 0; }
/* Reception leads the section as a full-width banner; the other four sit in a 2x2 grid, all 3:2. */
.gal-item--hero { grid-column: 1 / -1; }

.gal-btn {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 0;
  border: 1px solid var(--s2-line, #E6DFCF);
  border-radius: 14px;
  overflow: hidden;
  background: var(--s2-paper, #FFFCF5);
  cursor: zoom-in;
  text-align: start;
  transition: box-shadow .18s ease, transform .18s ease;
}
.gal-btn:hover { box-shadow: 0 10px 24px rgba(18, 58, 82, .12); transform: translateY(-2px); }
.gal-btn:focus-visible { outline: 3px solid var(--s2-teal, #246C95); outline-offset: 3px; }
.gal-btn img { display: block; width: 100%; height: auto; aspect-ratio: 3 / 2; object-fit: cover; }
.gal-cap {
  display: block;
  flex: 1;
  text-align: center;
  padding: 9px 12px 11px;
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--s2-body, #43555F);
  background: var(--s2-paper, #FFFCF5);
}

.gal-videos { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; list-style: none; margin: 0; padding: 0; }
.gal-video { border: 1px solid var(--s2-line, #E6DFCF); border-radius: 14px; overflow: hidden; background: var(--s2-paper, #FFFCF5); }
.gal-video video { display: block; width: 100%; height: auto; aspect-ratio: 16 / 9; object-fit: cover; background: #0F2330; }
/* The clinic tour leads the section: full-width hero, then the six clips in a 3x2 grid. */
.gal-video--hero { grid-column: 1 / -1; }
.gal-video--hero .gal-cap { font-size: 15px; }
@media (max-width: 900px) {
  .gal-videos { grid-template-columns: 1fr; }
}

.gal-cta { margin: 40px 0 0; }

.gal-lb {
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 8px;
  padding: 24px;
  background: rgba(15, 35, 48, .93);
}
.gal-lb__fig { margin: 0; display: flex; flex-direction: column; align-items: center; gap: 12px; }
.gal-lb__fig img { max-width: min(1100px, 88vw); max-height: 78vh; width: auto; height: auto; border-radius: 10px; }
.gal-lb__fig figcaption { display: flex; gap: 12px; align-items: center; font-size: 13px; color: #FFFCF5; text-align: center; }
.gal-lb__fig figcaption bdi { color: rgba(255, 252, 245, .7); font-size: 12px; }
.gal-lb__close {
  position: absolute;
  top: 14px;
  inset-inline-end: 18px;
  width: 42px;
  height: 42px;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 252, 245, .14);
  color: #FFFCF5;
  font-size: 26px;
  line-height: 1;
  cursor: pointer;
}
.gal-lb__close:hover { background: rgba(255, 252, 245, .26); }
.gal-lb__nav {
  width: 46px;
  height: 46px;
  border: 0;
  border-radius: 50%;
  background: rgba(255, 252, 245, .14);
  color: #FFFCF5;
  font-size: 28px;
  line-height: 1;
  cursor: pointer;
}
.gal-lb__nav:hover { background: rgba(255, 252, 245, .26); }
.gal-lb__nav:focus-visible, .gal-lb__close:focus-visible { outline: 3px solid var(--s2-yellow, #FCCE0C); outline-offset: 2px; }

@media (max-width: 900px) {
  .gal-grid { grid-template-columns: 1fr; }
}
@media (max-width: 640px) {
  .gal-lb { padding: 12px; }
  .gal-lb__nav { width: 40px; height: 40px; font-size: 24px; }
  .gal-lb__fig img { max-width: 92vw; max-height: 70vh; }
}
</style>
