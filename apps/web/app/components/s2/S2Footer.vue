<script setup lang="ts">
const { t, locale } = useI18n()
const localePath = useLocalePath()
const copy = useCopy()

const nav = computed(() => [
  { to: localePath('/'), label: t('s2.navHome') },
  { to: localePath('/about'), label: t('s2.navAbout') },
  { to: localePath('/services'), label: t('s2.navServices') },
  { to: localePath('/contact'), label: t('s2.navContact') },
])

const services = computed(() => {
  const list = copy.value?.services
  return Array.isArray(list) ? list.slice(0, 6) : []
})

const contact = computed(() => copy.value?.contact ?? {})
const socials = computed(() => {
  const c = contact.value || {}
  return [
    { href: c.facebook, label: 'Facebook', d: 'M13.6 21v-8h2.7l.4-3.1h-3.1V7.9c0-.9.25-1.5 1.55-1.5H16.8V3.6c-.3 0-1.3-.1-2.45-.1-2.42 0-4.08 1.48-4.08 4.2v2.2H7.5V13h2.77v8h3.33Z' },
    { href: c.instagram, label: 'Instagram', d: '' },
    { href: c.tiktok, label: 'TikTok', d: 'M16.3 3h-2.9v11.2a2.3 2.3 0 1 1-1.9-2.26V9.0a5.2 5.2 0 1 0 4.8 5.19V8.3a6.3 6.3 0 0 0 3.5 1.06V6.47a3.5 3.5 0 0 1-3.5-3.47Z' },
    { href: c.maps, label: 'Google Maps', d: '' },
  ].filter(s => !!s.href)
})

const hours = computed(() => {
  const c = contact.value || {}
  return locale.value === 'ar' ? c.hours_ar : c.hours_en
})
const hoursNote = computed(() => {
  const c = contact.value || {}
  return locale.value === 'ar' ? c.hours_note_ar : c.hours_note_en
})
const address = computed(() => {
  const c = contact.value || {}
  return locale.value === 'ar' ? c.address_ar : c.address_en
})
</script>

<template>
  <footer class="site-footer">
    <div class="shell footer-grid">
      <div class="footer-brand">
        <NuxtLink class="brand" :to="localePath('/')">
          <img class="logo__img" src="/brand/logo.png" :alt="t('s2.brandName')" width="354" height="96" decoding="async">
        </NuxtLink>
        <p>{{ t('s2.footer_blurb') }}</p>
        <div class="socials">
          <a v-for="s in socials" :key="s.label" :href="s.href" target="_blank" rel="noopener" :aria-label="s.label">
            <svg v-if="s.label === 'Facebook'" viewBox="0 0 24 24" aria-hidden="true"><path :d="s.d" fill="currentColor" /></svg>
            <svg v-else-if="s.label === 'Instagram'" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3.6" y="3.6" width="16.8" height="16.8" rx="5" stroke="currentColor" stroke-width="1.7" /><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="1.7" /><circle cx="17.1" cy="6.9" r="1.15" fill="currentColor" /></svg>
            <svg v-else-if="s.label === 'TikTok'" viewBox="0 0 24 24" aria-hidden="true"><path :d="s.d" fill="currentColor" /></svg>
            <svg v-else viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" /><circle cx="12" cy="10" r="2.4" stroke="currentColor" stroke-width="1.7" /></svg>
          </a>
        </div>
      </div>
      <div class="footer-col--links">
        <h4>{{ t('s2.footer_pages') }}</h4>
        <ul>
          <li v-for="item in nav" :key="item.to"><NuxtLink :to="item.to">{{ item.label }}</NuxtLink></li>
        </ul>
      </div>
      <div class="footer-col--links">
        <h4>{{ t('s2.footer_services') }}</h4>
        <ul>
          <li><NuxtLink :to="localePath('/services')">{{ t('s2.navServices') }}</NuxtLink></li>
          <li><NuxtLink :to="localePath('/gallery')">{{ t('s2.navGallery') }}</NuxtLink></li>
        </ul>
      </div>
      <div class="footer-col--contact">
        <h4>{{ t('s2.footer_contact') }}</h4>
        <ul>
          <li><a :href="`tel:${contact.phone_tel}`"><span dir="ltr">{{ contact.phone_display }}</span></a></li>
          <li><a :href="contact.whatsapp" target="_blank" rel="noopener">{{ locale === 'ar' ? 'واتساب' : 'WhatsApp' }}</a></li>
          <li><a :href="`mailto:${contact.email}`">{{ contact.email }}</a></li>
          <li>{{ hours }}</li>
          <li>{{ hoursNote }}</li>
          <li>{{ address }}</li>
        </ul>
      </div>
    </div>
    <div class="shell footer-bottom">
      <span>{{ t('s2.copyright') }}</span>
      <span class="footer-legal">
        <NuxtLink :to="localePath('/privacy')">{{ locale === 'ar' ? 'سياسة الخصوصية' : 'Privacy Policy' }}</NuxtLink>
        <span aria-hidden="true">·</span>
        <span>{{ t('s2.place') }}</span>
      </span>
    </div>
  </footer>
</template>
