<script setup lang="ts">
withDefaults(defineProps<{ withMap?: boolean, withHead?: boolean, asH1?: boolean }>(), { withMap: false, withHead: true, asH1: false })

const { t, tm, locale } = useI18n()
const contact = computed(() => ({
  address_ar: rt('s2.contact.address_ar'),
  address_en: rt('s2.contact.address_en'),
  phone_local: rt('s2.contact.phone_local'),
  phone_intl: rt('s2.contact.phone_intl'),
  email: rt('s2.contact.email'),
  hours_ar: rt('s2.contact.hours_ar'),
  hours_en: rt('s2.contact.hours_en'),
  whatsapp: rt('s2.contact.whatsapp'),
  maps: rt('s2.contact.maps'),
  facebook: rt('s2.contact.facebook'),
  instagram: rt('s2.contact.instagram'),
  tiktok: rt('s2.contact.tiktok'),
}))
const hours = computed(() => (locale.value === 'ar' ? contact.value.hours_ar : contact.value.hours_en))
const hoursNote = computed(() => (locale.value === 'ar' ? contact.value.hours_note_ar : contact.value.hours_note_en))
const address = computed(() => (locale.value === 'ar' ? contact.value.address_ar : contact.value.address_en))
const mapSrc = computed(() => `https://maps.google.com/maps?q=${encodeURIComponent(contact.value.address_en || '')}&z=16&output=embed`)
</script>

<template>
  <section class="section rule" :class="{ 'section--flush': !withHead }">
    <div class="shell">
      <template v-if="withHead">
        <span class="kicker">{{ t('s2.visit_kicker') }}</span>
        <component :is="asH1 ? 'h1' : 'h2'" class="section-title section-title--lg" style="margin-top:14px">{{ t('s2.visit_title') }}</component>
      </template>
      <div class="visit-grid">
        <div class="visit-card">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.5" /><path d="M12 7.5V12l3 2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" /></svg>
          <h3>{{ t('s2.label_hours') }}</h3>
          <p>{{ hours }}</p>
          <p class="muted">{{ hoursNote }}</p>
        </div>
        <div class="visit-card">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" /><circle cx="12" cy="10" r="2.4" stroke="currentColor" stroke-width="1.5" /></svg>
          <h3>{{ t('s2.label_address') }}</h3>
          <p>{{ address }}</p>
        </div>
        <div class="visit-card">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6.5 3.5h2.2l1.6 3.7-2 1.3a11 11 0 0 0 5.2 5.2l1.3-2 3.7 1.6v2.2a2.5 2.5 0 0 1-2.7 2.5A15.5 15.5 0 0 1 4 6.2 2.5 2.5 0 0 1 6.5 3.5Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" /></svg>
          <h3>{{ t('s2.label_phone') }}</h3>
          <p dir="ltr" style="text-align:start">{{ contact.phone_local }}</p>
          <p class="muted"><a :href="`mailto:${contact.email}`">{{ contact.email }}</a></p>
        </div>
      </div>
      <div v-if="withMap" class="map">
        <div class="map-fallback">
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" /><circle cx="12" cy="10" r="2.4" stroke="currentColor" stroke-width="1.5" /></svg>
          <b>{{ address }}</b>
        </div>
        <iframe :src="mapSrc" loading="lazy" referrerpolicy="no-referrer-when-downgrade" :title="t('s2.map_label')" />
        <div class="map-link">
          <a class="link-arrow" :href="contact.maps" target="_blank" rel="noopener">
            {{ t('s2.map_cta') }}
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
          </a>
        </div>
      </div>
    </div>
  </section>
</template>
