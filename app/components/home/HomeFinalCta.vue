<script setup lang="ts">
import { MapPin } from 'lucide-vue-next'
import { CLINIC } from '~/composables/useHomeClinic'

const triggerBooking = inject<(serviceSlug?: string) => void>('homeBookingTrigger', () => {})

const fields = [
  { label: 'home.quickBook.serviceLabel', placeholder: 'home.quickBook.servicePlaceholder' },
  { label: 'home.quickBook.dayLabel', placeholder: 'home.quickBook.dayPlaceholder' },
  { label: 'home.quickBook.phoneLabel', placeholder: 'home.quickBook.phonePlaceholder' },
]
</script>

<template>
  <section
    id="book"
    data-theme-band="dark"
    class="relative scroll-mt-20 overflow-hidden bg-ink py-16 text-center text-paper sm:py-24"
  >
    <!-- Decorative smile arcs -->
    <div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div class="absolute -bottom-[22rem] -start-[10rem] h-[36rem] w-[36rem] rounded-full border border-sorriso-yellow/25" />
      <div class="absolute -top-[26rem] end-[6%] h-[34rem] w-[34rem] rounded-full border border-sorriso-yellow/15" />
      <div class="absolute -bottom-[16rem] end-[18%] h-[26rem] w-[26rem] rounded-full bg-white/[0.03]" />
    </div>

    <div class="relative z-10 mx-auto w-full max-w-[1100px] px-5 sm:px-8">
      <p class="flex items-center justify-center gap-2 text-sm font-bold text-sorriso-yellow">
        <span class="h-1.5 w-1.5 rounded-full bg-sorriso-yellow" aria-hidden="true" />
        {{ $t('home.finalCta.eyebrow') }}
      </p>

      <h2 class="mt-4 text-[clamp(1.9rem,4vw,3.2rem)] font-black leading-[1.25] text-paper">
        {{ $t('home.finalCta.title') }}
      </h2>

      <p class="mx-auto mt-4 max-w-xl text-[15px] leading-[1.9] text-paper/65">
        {{ $t('home.finalCta.subtitle') }}
      </p>

      <!-- Quick booking bar: one tap opens the booking sheet, which collects service, slot and phone. -->
      <button
        type="button"
        class="mx-auto mt-10 flex w-full max-w-[880px] flex-col items-stretch gap-1 rounded-3xl bg-paper p-2 text-start shadow-[0_30px_70px_-40px_rgba(0,0,0,0.6)] transition-transform duration-150 hover:-translate-y-0.5 sm:flex-row sm:items-center sm:rounded-full sm:p-2.5"
        :aria-label="$t('home.quickBook.submit')"
        @click="triggerBooking()"
      >
        <span
          v-for="(field, idx) in fields"
          :key="field.label"
          class="flex-1 px-5 py-3 sm:py-2"
          :class="idx > 0 ? 'border-t border-line sm:border-s sm:border-t-0' : ''"
        >
          <span class="block text-[11px] font-bold text-brand-blue">
            {{ $t(field.label) }}
          </span>
          <span class="mt-0.5 block text-[14px] text-ink/45">
            {{ $t(field.placeholder) }}
          </span>
        </span>

        <span class="mt-2 inline-flex items-center justify-center rounded-2xl bg-sorriso-yellow px-8 py-3.5 text-sm font-black text-ink sm:mt-0 sm:rounded-full">
          {{ $t('home.quickBook.submit') }}
        </span>
      </button>

      <p v-if="CLINIC.address" class="mt-7 inline-flex items-center gap-2 text-[13px] font-semibold text-paper/60">
        <MapPin class="h-4 w-4 text-sorriso-yellow" aria-hidden="true" />
        {{ CLINIC.address }}
      </p>
    </div>
  </section>
</template>
