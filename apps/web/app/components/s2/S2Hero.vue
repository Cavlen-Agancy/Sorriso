<script setup lang="ts">
const localePath = useLocalePath()
const { t } = useI18n()
const triggerBooking = inject<((slug?: string) => void) | null>('homeBookingTrigger', null)
function goBook() {
  if (triggerBooking) triggerBooking()
  else navigateTo(localePath('/booking'))
}
</script>

<template>
  <section class="hero">
    <div class="shell hero-grid">
      <div class="hero-copy">
        <span class="kicker">{{ t('s2.hero_eyebrow') }}</span>
        <h1>{{ t('s2.hero_title') }}</h1>
        <p class="lead">{{ t('s2.hero_sub') }}</p>
        <div class="hero-cta">
          <a class="btn btn-primary" href="#" @click.prevent="goBook">{{ t('s2.hero_cta1') }}</a>
          <NuxtLink class="link-arrow" :to="localePath('/services')">
            {{ t('s2.hero_cta2') }}
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </NuxtLink>
        </div>
      </div>
      <div class="hero-media">
        <figure class="media media--main">
          <picture>
            <source type="image/webp" sizes="(max-width: 860px) 92vw, 640px" srcset="/images/clinic/lobby.webp 600w">
            <img src="/images/clinic/lobby.webp" width="600" height="400" :alt="t('s2.img_lobby')" fetchpriority="high" decoding="async">
          </picture>
        </figure>
        <figure class="media media--small">
          <picture>
            <source type="image/webp" sizes="(max-width: 860px) 40vw, 280px" srcset="/images/clinic/entrance.webp 480w">
            <img src="/images/clinic/entrance.webp" width="480" height="320" :alt="t('s2.img_entrance')" loading="lazy" decoding="async">
          </picture>
        </figure>
      </div>
    </div>
  </section>
</template>
