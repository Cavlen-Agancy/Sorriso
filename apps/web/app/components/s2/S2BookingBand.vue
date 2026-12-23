<script setup lang="ts">
const localePath = useLocalePath()
const { t } = useI18n()
const copy = useCopy()
const contact = computed(() => copy.value?.contact ?? {})
const triggerBooking = inject<((slug?: string) => void) | null>('homeBookingTrigger', null)
function goBook() {
  if (triggerBooking) triggerBooking()
  else navigateTo(localePath('/booking'))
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
