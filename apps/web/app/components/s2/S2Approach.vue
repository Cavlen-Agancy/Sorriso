<script setup lang="ts">
const localePath = useLocalePath()
const { t } = useI18n()
const copy = useCopy()
const steps = computed(() => {
  const list = copy.value?.approach
  return Array.isArray(list) ? list : []
})
</script>

<template>
  <section class="section rule">
    <div class="shell approach-grid">
      <div class="approach-media">
        <figure class="media">
          <picture>
            <source type="image/webp" sizes="(max-width: 860px) 92vw, 560px" srcset="/images/clinic/sterilization-640.webp 640w, /images/clinic/sterilization-875.webp 875w">
            <img src="/images/clinic/sterilization-875.webp" width="875" height="583" :alt="t('s2.img_sterilization')" loading="lazy" decoding="async">
          </picture>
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
          <NuxtLink class="link-arrow" :to="localePath('/booking')">
            {{ t('s2.cta') }}
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </NuxtLink>
        </div>
      </div>
    </div>
  </section>
</template>
