<script setup lang="ts">
import { Mail, MapPin, Phone } from 'lucide-vue-next'
import IconWhatsApp from '../icons/IconWhatsApp.vue'

const { t, locale } = useI18n()
const localePath = useLocalePath()

const { data: general } = await useAsyncData('footer-general', () =>
  $fetch<any>('/api/settings/general').then(v => v ?? null),
  { server: true, lazy: true },
)

const year = new Date().getFullYear()
const { openBanner: openConsentBanner } = useCookieConsent()

const siteDisplayName = computed(() => general.value?.siteNameEn || t('brand.name'))
const tagline = computed(() => general.value?.taglineEn || t('brand.tagline'))

const { data: footerServices } = await useAsyncData('footer-services', () =>
  $fetch<any[]>('/api/services').then(v => v ?? []).catch(() => []),
  { server: true, lazy: true },
)

const displayedServices = computed(() => (footerServices.value || []).slice(0, 5))
</script>

<template>
  <footer class="border-t border-white/10 bg-navy pb-24 pt-16 text-blue-100/90 transition-colors md:pb-12">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
        <!-- Brand -->
        <div class="space-y-4 lg:col-span-4">
          <NuxtLink :to="localePath('/')" class="group inline-flex items-center gap-2.5 rounded-md text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-yellow">
            <img
              v-if="general?.logoPath"
              :src="general.logoPath"
              width="150" height="44" :alt="siteDisplayName"
              class="h-11 w-auto max-w-[150px] rounded-md bg-white object-contain p-1"
            />
            <img
              v-else
              src="/brand/logo-white-transparent-small.png"
              alt="Sorriso Dental Clinics"
              width="162"
              height="44"
              class="h-10 w-auto object-contain"
              loading="lazy"
            />
          </NuxtLink>

          <p class="max-w-sm font-heading text-xl font-medium leading-snug text-cream">
            {{ tagline }}
          </p>

          <p class="max-w-sm text-xs leading-relaxed text-blue-100/75">
            {{ t('footer.description') }}
          </p>

          <div class="pt-2">
            <AppSocialLinks variant="footer" />
          </div>
        </div>

        <!-- Navigation -->
        <div class="space-y-4 lg:col-span-2">
          <h3 class="flex items-center gap-2 font-body text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-yellow">
            <span class="h-1.5 w-1.5 rounded-full bg-brand-yellow" aria-hidden="true" />
            <span>{{ t('footer.platformNavigation') }}</span>
          </h3>
          <ul class="space-y-2.5 text-sm">
            <li>
              <NuxtLink :to="localePath('/')" class="inline-flex items-center gap-1.5 py-0.5 text-blue-100/80 transition duration-150 hover:translate-x-1 hover:text-brand-yellow">
                <span>{{ t('nav.home') }}</span>
              </NuxtLink>
            </li>
            <li>
              <NuxtLink :to="localePath('/services')" class="inline-flex items-center gap-1.5 py-0.5 text-blue-100/80 transition duration-150 hover:translate-x-1 hover:text-brand-yellow">
                <span>{{ t('nav.services') }}</span>
              </NuxtLink>
            </li>
            <li>
              <NuxtLink :to="`${localePath('/')}#first-visit`" class="inline-flex items-center gap-1.5 py-0.5 text-blue-100/80 transition duration-150 hover:translate-x-1 hover:text-brand-yellow">
                <span>{{ t('home.nav.firstVisit') }}</span>
              </NuxtLink>
            </li>
            <li>
              <button
                type="button"
                class="inline-flex cursor-pointer items-center gap-1.5 py-0.5 text-left text-blue-100/80 transition duration-150 hover:translate-x-1 hover:text-brand-yellow"
                @click="openConsentBanner"
              >
                <span>{{ t('consent.cookieSettings') }}</span>
              </button>
            </li>
          </ul>
        </div>

        <!-- Services -->
        <div class="space-y-4 lg:col-span-3">
          <h3 class="flex items-center gap-2 font-body text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-yellow">
            <span class="h-1.5 w-1.5 rounded-full bg-brand-yellow" aria-hidden="true" />
            <span>{{ t('nav.services') }}</span>
          </h3>
          <ul v-if="displayedServices.length" class="space-y-2.5 text-sm">
            <li v-for="srv in displayedServices" :key="srv.id || srv.slug">
              <NuxtLink
                :to="localePath('/booking/' + srv.slug)"
                class="inline-flex max-w-full items-center gap-1.5 truncate py-0.5 text-blue-100/80 transition duration-150 hover:translate-x-1 hover:text-brand-yellow"
              >
                <span>{{ (locale === 'en' && srv.nameEn) ? srv.nameEn : srv.name }}</span>
              </NuxtLink>
            </li>
          </ul>
          <div v-else class="text-sm">
            <NuxtLink
              :to="localePath('/services')"
              class="inline-flex items-center gap-1.5 text-blue-100/80 transition duration-150 hover:translate-x-1 hover:text-brand-yellow"
            >
              <span>{{ t('home.viewAllServices') || 'Browse All Treatments' }} &rarr;</span>
            </NuxtLink>
          </div>
        </div>

        <!-- Contact -->
        <div class="space-y-4 lg:col-span-3">
          <h3 class="flex items-center gap-2 font-body text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-yellow">
            <span class="h-1.5 w-1.5 rounded-full bg-brand-yellow" aria-hidden="true" />
            <span>{{ t('footer.contact') }}</span>
          </h3>
          <ul class="space-y-3.5 text-sm">
            <li class="group flex items-start gap-3">
              <div class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-brand-yellow shadow-xs">
                <MapPin class="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <span class="block text-[11px] font-semibold uppercase tracking-wider text-blue-100/60">{{ t('footer.address') }}</span>
                <address class="not-italic text-xs leading-relaxed text-blue-100/90">
                  {{ locale === 'ar'
                    ? (general?.contactAddressAr || t('footer.addressLine'))
                    : (general?.contactAddressEn || general?.contactAddressAr || 'The Gate Plaza Mall, Sheikh Zayed City, Giza Governorate') }}
                </address>
              </div>
            </li>

            <li class="group flex items-start gap-3">
              <div class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-brand-yellow shadow-xs">
                <Phone class="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <span class="block text-[11px] font-semibold uppercase tracking-wider text-blue-100/60">{{ t('footer.phone') }}</span>
                <a v-if="general?.contactPhone1" :href="`tel:${general.contactPhone1}`" :aria-label="t('footer.callAria')" dir="ltr" class="font-mono text-sm text-white transition-colors hover:text-brand-yellow">
                  {{ general.contactPhone1 }}
                </a>
              </div>
            </li>

            <li class="group flex items-start gap-3">
              <div class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-brand-yellow shadow-xs">
                <IconWhatsApp class="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <span class="block text-[11px] font-semibold uppercase tracking-wider text-blue-100/60">WhatsApp</span>
                <a v-if="general?.contactWhatsapp || general?.contactPhone1" :href="`https://wa.me/${toWhatsAppIntl(general?.contactWhatsapp || general?.contactPhone1 || '')}`" target="_blank" rel="noopener noreferrer" :aria-label="t('footer.whatsappAria')" dir="ltr" class="font-mono text-sm text-white transition-colors hover:text-brand-yellow">
                  {{ general?.contactWhatsapp || general?.contactPhone1 }}
                </a>
              </div>
            </li>

            <li v-if="general?.contactEmail" class="group flex items-start gap-3">
              <div class="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-brand-yellow shadow-xs">
                <Mail class="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <span class="block text-[11px] font-semibold uppercase tracking-wider text-blue-100/60">{{ t('footer.email') }}</span>
                <a :href="`mailto:${general.contactEmail}`" :aria-label="t('footer.emailAria')" class="text-sm text-white transition-colors hover:text-brand-yellow">
                  {{ general.contactEmail }}
                </a>
              </div>
            </li>
          </ul>
        </div>
      </div>

      <div class="flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-8 text-center text-xs text-blue-100/70 sm:flex-row sm:text-left">
        <p>&copy; {{ year }} {{ siteDisplayName }}. {{ t('footer.rightsReserved') }}</p>
        <p class="text-[11px] tracking-wide text-blue-100/60">{{ t('footer.hoursLine') }}</p>
      </div>
    </div>
  </footer>
</template>
