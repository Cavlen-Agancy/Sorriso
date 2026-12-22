<script setup lang="ts">
const { t, rt } = useI18n()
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
const triggerBooking = inject<((slug?: string) => void) | null>('homeBookingTrigger', null)
function goBook() {
  if (triggerBooking) triggerBooking()
  else navigateTo('/booking')
}
</script>

<template>
  <section id="book" class="booking">
    <div class="shell">
      <div class="booking-head">
        <div>
          <span class="kicker">{{ t('s2.book_kicker') }}</span>
          <div class="booking-title-wrap" style="margin-top:14px">
            <h2 class="booking-title">{{ t('s2.book_title') }}</h2>
          </div>
        </div>
        <div class="booking-side">
          <p>{{ t('s2.book_intro') }}</p>
          <div class="wa">
            <span class="label">{{ t('s2.whatsapp') }}</span>
            <a :href="contact.whatsapp" target="_blank" rel="noopener"><span dir="ltr">{{ contact.phone_local }}</span></a>
            <small><span>{{ t('s2.intl') }}</span> <bdi dir="ltr">{{ contact.phone_intl }}</bdi></small>
          </div>
        </div>
      </div>
      <div class="booking-actions">
        <a class="btn btn-primary" href="#" @click.prevent="goBook">{{ t('s2.form_submit') }}</a>
        <span class="note">{{ t('s2.form_note') }}</span>
      </div>
    </div>
  </section>
</template>
