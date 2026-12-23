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
  <section class="cta-band">
    <div class="shell cta-inner">
      <div>
        <h2>{{ t('s2.cta_title') }}</h2>
        <p>{{ t('s2.cta_body') }}</p>
      </div>
      <div class="cta-actions">
        <a class="btn btn-primary" href="#" @click.prevent="goBook">{{ t('s2.cta') }}</a>
        <NuxtLink class="btn btn-outline" :to="localePath('/contact')">{{ t('s2.navContact') }}</NuxtLink>
      </div>
    </div>
  </section>
</template>
