<script setup lang="ts">
const { t, tm, rt } = useI18n()
const steps = computed(() => {
  const list = tm('s2.approach') as unknown
  return Array.isArray(list) ? list.map((item) => rt(item as never)) : []
})
</script>

<template>
  <section class="section rule">
    <div class="shell approach-grid">
      <div class="approach-media">
        <figure class="media">
          <img src="/images/reception-3.webp" width="1280" height="853" :alt="t('s2.img_clinic')" loading="lazy" decoding="async">
        </figure>
      </div>
      <div class="approach-copy">
        <span class="kicker">{{ t('s2.about_kicker') }}</span>
        <h2 class="section-title" style="margin-top:14px">{{ t('s2.about_title') }}</h2>
        <p>{{ t('s2.about_body') }}</p>
        <p>{{ t('s2.about_body2') }}</p>
      </div>
      <div class="approach-list">
        <ol>
          <li v-for="(s, i) in steps" :key="i">
            <span class="svc-num">{{ String(i + 1).padStart(2, '0') }}</span><span>{{ s }}</span>
          </li>
        </ol>
        <div style="margin-top:28px">
          <NuxtLink class="link-arrow" to="/booking">
            {{ t('s2.cta') }}
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </NuxtLink>
        </div>
      </div>
    </div>
  </section>
</template>
