<script setup lang="ts">

definePageMeta({ layout: 'home' })
const { t, locale } = useI18n()
const localePath = useLocalePath()
const route = useRoute()
const token = String(route.params.token)

const { data: booking, error, refresh } = await useAsyncData(`booking-manage-${token}`, () =>
  $fetch<any>(`/api/bookings/manage/${token}`).then(v => v ?? null),
)

if (error.value || !booking.value) {
  throw createError({ statusCode: 404, statusMessage: 'Booking not found', fatal: true })
}

useHead(() => ({ title: `${t('manage.title')} | ${t('brand.name')}` }))

const confirmOpen = ref(false)
const reason = ref('')
const cancelling = ref(false)
const formError = ref('')
const done = ref(false)
const cancelDialogRef = ref<HTMLElement | null>(null)

useFocusTrap(cancelDialogRef, confirmOpen, {
  onEscape: () => {
    if (!cancelling.value) confirmOpen.value = false
  },
})

function fmtDate(iso: string): string {
  return formatDateTime(iso, intlLocale(locale.value), booking.value?.timezone || DEFAULT_SALON_TIMEZONE)
}

async function cancel() {
  cancelling.value = true
  formError.value = ''
  try {
    await $fetch<any>(`/api/bookings/manage/${token}/cancel`, {
      method: 'POST',
      body: { reason: reason.value.trim() || undefined },
    })
    done.value = true
    confirmOpen.value = false
    await refresh()
  }
  catch (e: any) {
    formError.value = e?.data?.message || e?.data?.statusMessage || t('manage.cancelFailed')
  }
  finally {
    cancelling.value = false
  }
}

const cancelled = computed(() => booking.value?.status === 'CANCELLED' || done.value)
</script>

<template>
  <div class="min-h-[80dvh] bg-paper px-4 py-8 text-ink dark:bg-bg dark:text-white sm:px-6 sm:py-12">
    <div class="mx-auto max-w-xl">
      <nav class="mb-6 flex flex-wrap items-center gap-1.5 text-xs font-medium text-ink-muted dark:text-blue-100/80" aria-label="Breadcrumb">
        <NuxtLink :to="localePath('/')" class="transition-colors hover:text-brand-blue dark:hover:text-accent">{{ t('nav.home') }}</NuxtLink>
        <span class="text-ink-muted/50 dark:text-blue-100/40" aria-hidden="true">/</span>
        <span class="font-semibold text-ink dark:text-white">{{ t('manage.title') }}</span>
      </nav>

      <div class="rounded-2xl border border-line bg-paper p-6 shadow-sm dark:border-white/10 dark:bg-surface sm:p-8">
        <h1 class="font-heading text-3xl font-medium tracking-tight text-ink dark:text-white">{{ booking.serviceNameEn || booking.serviceName }}</h1>
        <p class="mt-2 text-sm font-semibold text-brand-blue dark:text-accent">{{ fmtDate(booking.startsAt) }} · {{ booking.durationMinSnapshot }} {{ t('services.minutes') }}</p>
        <p v-if="booking.staffName" class="mt-1 text-xs text-ink-muted dark:text-blue-100">Provider: {{ booking.staffName }}</p>
        <p class="mt-1 mb-6 text-xs text-ink-muted dark:text-blue-100/80">
          {{ t('booking.bookingNo') }}: <span class="font-mono font-semibold text-ink break-all dark:text-white">{{ booking.bookingNumber }}</span>
        </p>

        <div v-if="cancelled" role="status" class="rounded-xl border border-line bg-sand/50 p-4 text-xs font-medium text-ink dark:border-white/10 dark:bg-bg/50 dark:text-white">
          <p class="font-bold">{{ t('manage.cancelledTitle') }}</p>
        </div>
        <template v-else-if="booking.canCancel">
          <p class="mb-4 text-xs leading-relaxed text-ink-muted dark:text-blue-100/85">{{ t('manage.policy', { hours: booking.cancelWindowHours }) }}</p>
          <button
            type="button"
            class="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-rose-600 px-7 text-xs font-bold text-white shadow-sm transition hover:bg-rose-700 active:scale-[0.98]"
            @click="confirmOpen = true"
          >
            {{ t('manage.cancelBtn') }}
          </button>
        </template>
        <p v-else role="status" class="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs font-medium text-amber-900 dark:border-yellow-900/40 dark:bg-yellow-950/20 dark:text-yellow-200">
          {{ t('manage.lateText') }}
        </p>
      </div>

      <div
        v-if="confirmOpen"
        ref="cancelDialogRef"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        role="dialog"
        aria-modal="true"
        @click.self="confirmOpen = false"
        @keydown.escape="confirmOpen = false"
      >
        <div class="w-full max-w-md rounded-2xl border border-line bg-paper p-6 shadow-xl dark:border-white/10 dark:bg-surface">
          <h3 class="font-heading text-2xl font-medium text-ink dark:text-white">{{ t('manage.confirmTitle') }}</h3>
          <p class="mt-2 mb-4 text-xs leading-relaxed text-ink-muted dark:text-blue-100/85">{{ t('manage.confirmText') }}</p>
          <label class="mb-4 block">
            <span class="mb-1.5 block text-xs font-semibold text-ink dark:text-blue-100">{{ t('manage.reasonOpt') }}</span>
            <input
              v-model="reason"
              type="text"
              name="cancel-reason"
              autocomplete="off"
              class="h-11 w-full rounded-xl border border-line bg-sand/30 px-3.5 text-sm text-ink transition-colors focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/20 dark:border-white/15 dark:bg-bg/60 dark:text-white"
            />
          </label>
          <div
            v-if="formError"
            role="alert"
            class="mb-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300"
          >
            {{ formError }}
          </div>
          <div class="flex justify-end gap-3 pt-2">
            <button type="button" class="min-h-11 cursor-pointer rounded-full px-5 text-xs font-semibold text-ink-muted transition-colors hover:text-ink dark:text-blue-100 dark:hover:text-white" @click="confirmOpen = false">
              {{ t('manage.keep') }}
            </button>
            <button
              type="button"
              :disabled="cancelling"
              class="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-rose-600 px-6 text-xs font-bold text-white shadow-sm hover:bg-rose-700 disabled:opacity-50"
              @click="cancel"
            >
              <span v-if="cancelling" class="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
              {{ t('manage.confirmBtn') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
