<script setup lang="ts">
import { Image as ImageIcon, Trash2, UploadCloud } from 'lucide-vue-next'

const { t, locale } = useI18n()
const canManageSettings = useAdminCan('settings.business')
const toast = useAdminToast()
const { confirm: confirmDialog } = useAdminConfirm()

const {
  form, data, refresh, loading, statusMessage, isError, dirty, save, reset,
} = await useSettingsForm({
  key: 'settings-general',
  endpoint: '/api/admin/settings',
  defaults: {
    siteNameAr: '',
    siteNameEn: '',
    taglineAr: '',
    taglineEn: '',
    primaryDarkColor: '#1C2940',
    primaryColor: '#1C2940',
    accentColor: '#F5CC07',
  },
  saveEndpoint: '/api/admin/settings/general',
  successAr: 'تم حفظ الإعدادات العامة بنجاح.',
  successEn: 'General brand settings saved successfully.',
  failAr: 'حدث خطأ أثناء الحفظ.',
  failEn: 'Failed to save settings.',
})

const uploadingType = ref<string | null>(null)
const dragOver = ref<string | null>(null)

// Non-blocking hints: flag EN-filled / AR-empty pairs so missing translations are noticed before publishing.
const missingAr = computed(() => ({
  siteName: !!form.siteNameEn.trim() && !form.siteNameAr.trim(),
  tagline: !!form.taglineEn.trim() && !form.taglineAr.trim(),
}))

const missingArCount = computed(() => Object.values(missingAr.value).filter(Boolean).length)

const uploadLabels: Record<string, { en: string, ar: string }> = {
  logo: { en: t('adm.generalLogo'), ar: 'الشعار' },
  favicon: { en: t('adm.generalFavicon'), ar: 'أيقونة المتصفح' },
  hero: { en: 'Hero image', ar: 'صورة الواجهة' },
}

async function uploadFileData(type: 'logo' | 'favicon' | 'hero', file: File) {
  uploadingType.value = type
  const label = uploadLabels[type]['en']
  const fd = new FormData()
  fd.append('file', file)
  try {
    await $fetch(`/api/admin/settings/${type}`, { method: 'POST', body: fd })
    await refresh()
    toast.success(
      'Upload Successful',
      `New ${label.toLowerCase()} saved.`,
    )
  }
  catch (e: any) {
    const msg = e?.data?.message || ('Upload failed.')
    statusMessage.value = msg
    isError.value = true
    toast.error(
      'Upload Failed',
      msg,
    )
  }
  finally {
    uploadingType.value = null
  }
}

async function uploadFile(type: 'logo' | 'favicon' | 'hero', event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  ;(event.target as HTMLInputElement).value = ''
  if (!file) return
  await uploadFileData(type, file)
}

function onDrop(type: 'logo' | 'favicon' | 'hero', event: DragEvent) {
  event.preventDefault()
  dragOver.value = null
  const file = event.dataTransfer?.files?.[0]
  if (file) void uploadFileData(type, file)
}

const deletingLogo = ref(false)
async function deleteLogo() {
  if (deletingLogo.value) return
  const ok = await confirmDialog({
    title: 'Delete logo?',
    message: 'The current logo will be removed from the site.',
    confirmLabel: 'Delete',
  })
  if (!ok) return
  deletingLogo.value = true
  try {
    await $fetch('/api/admin/settings/logo', { method: 'DELETE' })
    await refresh()
    toast.success(
      'Logo deleted',
      'Current logo removed.',
    )
  }
  catch (e: any) {
    const msg = e?.data?.message || ('Failed to delete logo.')
    statusMessage.value = msg
    isError.value = true
  }
  finally {
    deletingLogo.value = false
  }
}
</script>

<template>
  <form class="space-y-4" :dir="'ltr'" @submit.prevent="save">
    <!-- Field 1: Store Name -->
    <div class="rounded-md border bg-white p-4 shadow-xs dark:bg-neutral-900" :style="{ borderColor: 'var(--color-border)' }">
      <h2 class="mb-1 font-heading text-base font-bold text-neutral-900 dark:text-neutral-100">
        {{ t('adm.generalName') }}
      </h2>
      <p class="mb-3 text-xs text-neutral-500 dark:text-neutral-400">
        {{ t('adm.generalNameHint') }}
      </p>

      <div class="grid gap-4 sm:grid-cols-2">
        <div>
          <label class="block">
            <span class="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              {{ t('adm.generalNameAr') }}
            </span>
            <input v-model="form.siteNameAr" type="text" placeholder="أمير" dir="rtl" :class="settingsInputCls" :style="{ borderColor: missingAr.siteName ? '#F59E0B' : 'var(--color-border)' }" />
            <span v-if="missingAr.siteName" class="mt-1 block text-[11px] font-medium text-amber-600 dark:text-amber-400">
              {{ t('adm.warnArEmpty') }}
            </span>
          </label>
          <!-- Live navbar preview (AR) -->
          <div class="mt-2 flex h-14 items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 dark:border-neutral-700 dark:bg-bg">
            <img v-if="data?.logoPath" :src="data.logoPath" alt="" class="h-8 w-auto max-w-[80px] rounded object-contain" loading="lazy" />
            <img v-else src="/logo.png" alt="" class="h-8 w-8 rounded object-contain" loading="lazy" />
            <div class="leading-tight">
              <span class="block text-sm font-bold text-neutral-900 dark:text-white">{{ form.siteNameAr || 'أمير' }}</span>
              <span class="block text-[10px] text-neutral-400">{{ form.taglineAr || 'اعملها صح، اعملها بذكاء' }}</span>
            </div>
          </div>
        </div>

        <div>
          <label class="block">
            <span class="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              {{ t('adm.generalNameEn') }}
            </span>
            <input v-model="form.siteNameEn" type="text" placeholder="Sorriso Dental Clinics" dir="ltr" :class="settingsInputCls" :style="{ borderColor: 'var(--color-border)' }" />
          </label>
          <!-- Live navbar preview (EN) -->
          <div class="mt-2 flex h-14 items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 dark:border-neutral-700 dark:bg-bg" dir="ltr">
            <img v-if="data?.logoPath" :src="data.logoPath" alt="" class="h-8 w-auto max-w-[80px] rounded object-contain" loading="lazy" />
            <img v-else src="/logo.png" alt="" class="h-8 w-8 rounded object-contain" loading="lazy" />
            <div class="leading-tight">
              <span class="block text-sm font-bold text-neutral-900 dark:text-white">{{ form.siteNameEn || 'Sorriso Dental Clinics' }}</span>
              <span class="block text-[10px] text-neutral-400">{{ form.taglineEn || 'Healthy smiles start here' }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Field 2: Logo -->
    <div class="rounded-md border bg-white p-4 shadow-xs dark:bg-neutral-900" :style="{ borderColor: 'var(--color-border)' }">
      <h2 class="mb-1 font-heading text-base font-bold text-neutral-900 dark:text-neutral-100">
        {{ t('adm.generalLogo') }}
      </h2>
      <p class="mb-3 text-xs text-neutral-500 dark:text-neutral-400">
        {{ t('adm.generalLogoSize') }}
      </p>

      <label
        class="group block cursor-pointer rounded-md border-2 border-dashed p-6 text-center transition-colors hover:border-primary hover:bg-primary/5"
        :style="{ borderColor: dragOver === 'logo' ? 'rgb(var(--primary))' : 'var(--color-border)' }"
        @dragover.prevent="dragOver = 'logo'"
        @dragleave="dragOver = null"
        @drop="onDrop('logo', $event)"
      >
        <div class="flex flex-col items-center">
          <div v-if="data?.logoPath" class="mb-2 flex h-16 items-center justify-center overflow-hidden rounded-md border bg-neutral-50 px-4 dark:bg-bg">
            <img :src="data.logoPath" alt="Logo preview" class="max-h-full max-w-[200px] object-contain" loading="lazy" />
          </div>
          <UploadCloud v-else class="h-8 w-8 text-neutral-400 transition-colors group-hover:text-primary" aria-hidden="true" />
          <span class="mt-2 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            {{ uploadingType === 'logo' ? (t('adm.uploading')) : (t('adm.generalLogoBrowse')) }}
          </span>
          <span class="mt-1 block text-[11px] text-neutral-400">{{ t('adm.generalUploadHint') }}</span>
        </div>
        <input type="file" accept="image/*" class="hidden" @change="uploadFile('logo', $event)" />
      </label>

      <div v-if="data?.logoPath" class="mt-2 flex items-center justify-between">
        <span class="text-[11px] text-neutral-400">{{ t('adm.generalLogoCurrent') }}</span>
        <button
          type="button"
          :disabled="deletingLogo || !canManageSettings"
          class="inline-flex h-11 items-center gap-1.5 rounded-md border border-rose-200 px-3 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-50 dark:border-rose-900/50 dark:text-rose-400 dark:hover:bg-rose-950/40"
          @click="deleteLogo"
        >
          <Trash2 class="h-3.5 w-3.5" aria-hidden="true" />
          <span>{{ deletingLogo ? '…' : (t('adm.generalLogoDelete')) }}</span>
        </button>
      </div>
    </div>

    <!-- Field 3: Tagline -->
    <div class="rounded-md border bg-white p-4 shadow-xs dark:bg-neutral-900" :style="{ borderColor: 'var(--color-border)' }">
      <h2 class="mb-1 font-heading text-base font-bold text-neutral-900 dark:text-neutral-100">
        {{ t('adm.generalTagline') }}
      </h2>
      <p class="mb-3 text-xs text-neutral-500 dark:text-neutral-400">
        {{ t('adm.generalTaglineHint') }}
      </p>
      <div class="grid gap-4 sm:grid-cols-2">
        <label class="block">
          <span class="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            {{ t('adm.generalTaglineAr') }}
          </span>
          <input v-model="form.taglineAr" type="text" placeholder="اعملها صح، اعملها بذكاء" dir="rtl" :class="settingsInputCls" :style="{ borderColor: missingAr.tagline ? '#F59E0B' : 'var(--color-border)' }" />
          <span v-if="missingAr.tagline" class="mt-1 block text-[11px] font-medium text-amber-600 dark:text-amber-400">
            {{ t('adm.warnArEmpty') }}
          </span>
        </label>
        <label class="block">
          <span class="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            {{ t('adm.generalTaglineEn') }}
          </span>
          <input v-model="form.taglineEn" type="text" placeholder="Do It Right, Do It Smart" dir="ltr" :class="settingsInputCls" :style="{ borderColor: 'var(--color-border)' }" />
        </label>
      </div>
    </div>

    <!-- Field 4: Brand Colors -->
    <div class="rounded-md border bg-white p-4 shadow-xs dark:bg-neutral-900" :style="{ borderColor: 'var(--color-border)' }">
      <h2 class="mb-1 font-heading text-base font-bold text-neutral-900 dark:text-neutral-100">
        {{ t('adm.generalColors') }}
      </h2>
      <p class="mb-3 text-xs text-neutral-500 dark:text-neutral-400">
        {{ t('adm.generalColorsHint') }}
      </p>

      <div class="grid gap-4 sm:grid-cols-3">
        <div>
          <span class="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            {{ t('adm.generalColorDarkPrimary') }}
          </span>
          <div class="flex items-center gap-2">
            <label class="relative h-11 w-10 shrink-0 cursor-pointer overflow-hidden rounded-full border border-neutral-300 shadow-xs" :style="{ backgroundColor: form.primaryDarkColor }" title="Pick color">
              <input v-model="form.primaryDarkColor" type="color" class="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
            </label>
            <input v-model="form.primaryDarkColor" type="text" placeholder="#1C2940" dir="ltr" :class="settingsInputCls" pattern="#[0-9a-fA-F]{6}" maxlength="7" />
          </div>
        </div>

        <div>
          <span class="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            {{ t('adm.generalColorPrimary') }}
          </span>
          <div class="flex items-center gap-2">
            <label class="relative h-11 w-10 shrink-0 cursor-pointer overflow-hidden rounded-full border border-neutral-300 shadow-xs" :style="{ backgroundColor: form.primaryColor }" title="Pick color">
              <input v-model="form.primaryColor" type="color" class="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
            </label>
            <input v-model="form.primaryColor" type="text" placeholder="#1C2940" dir="ltr" :class="settingsInputCls" pattern="#[0-9a-fA-F]{6}" maxlength="7" />
          </div>
        </div>

        <div>
          <span class="mb-1.5 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
            {{ t('adm.generalColorAccent') }}
          </span>
          <div class="flex items-center gap-2">
            <label class="relative h-11 w-10 shrink-0 cursor-pointer overflow-hidden rounded-full border border-neutral-300 shadow-xs" :style="{ backgroundColor: form.accentColor }" title="Pick color">
              <input v-model="form.accentColor" type="color" class="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
            </label>
            <input v-model="form.accentColor" type="text" placeholder="#F5CC07" dir="ltr" :class="settingsInputCls" pattern="#[0-9a-fA-F]{6}" maxlength="7" />
          </div>
        </div>
      </div>

      <!-- Live mini-navbar preview -->
      <div class="mt-4 overflow-hidden rounded-lg border border-neutral-200 dark:border-neutral-700">
        <div class="flex h-14 items-center justify-between gap-3 px-4" :style="{ backgroundColor: form.primaryDarkColor }" dir="ltr">
          <div class="flex items-center gap-2">
            <span class="flex h-8 w-8 items-center justify-center rounded bg-white/15 text-sm font-black" :style="{ color: form.accentColor }">M</span>
            <div class="leading-tight">
              <span class="block text-sm font-bold text-white">{{ form.siteNameEn || 'Sorriso Dental Clinics' }}</span>
              <span class="block text-[10px]" :style="{ color: form.accentColor }">{{ form.taglineEn || 'Do It Right, Do It Smart' }}</span>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span class="rounded-md px-3 py-1.5 text-xs font-bold text-white" :style="{ backgroundColor: form.primaryColor }">{{ t('ui.btnPreviewPrimary') }}</span>
            <span class="rounded-md px-3 py-1.5 text-xs font-bold text-neutral-950" :style="{ backgroundColor: form.accentColor }">{{ t('ui.btnPreviewSecondary') }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Field 5: Favicon -->
    <div class="rounded-md border bg-white p-4 shadow-xs dark:bg-neutral-900" :style="{ borderColor: 'var(--color-border)' }">
      <h2 class="mb-1 font-heading text-base font-bold text-neutral-900 dark:text-neutral-100">
        {{ t('adm.generalFavicon') }}
      </h2>
      <p class="mb-3 text-xs text-neutral-500 dark:text-neutral-400">
        {{ t('adm.generalFaviconSize') }}
      </p>
      <div class="flex items-center gap-4">
        <label
          class="group flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-md border-2 border-dashed transition-colors hover:border-primary hover:bg-primary/5"
          :style="{ borderColor: dragOver === 'favicon' ? 'rgb(var(--primary))' : 'var(--color-border)' }"
          @dragover.prevent="dragOver = 'favicon'"
          @dragleave="dragOver = null"
          @drop="onDrop('favicon', $event)"
        >
          <img v-if="data?.faviconPath" :src="data.faviconPath" alt="Favicon preview" class="h-16 w-16 object-contain" style="width: 64px; height: 64px;" loading="lazy" />
          <ImageIcon v-else class="h-6 w-6 text-neutral-400" aria-hidden="true" />
          <input type="file" accept="image/x-icon,image/png" class="hidden" @change="uploadFile('favicon', $event)" />
        </label>
        <div class="text-xs text-neutral-500 dark:text-neutral-400">
          <p class="font-semibold text-neutral-700 dark:text-neutral-300">
            {{ uploadingType === 'favicon' ? (t('adm.uploading')) : (t('adm.generalFaviconPick')) }}
          </p>
          <p class="mt-1 text-[11px]">{{ t('adm.generalIconHint') }}</p>
        </div>
      </div>
    </div>

    <!-- Homepage Hero Slideshow (multi-image, managed here) -->
    <AdminSettingsHero />

    <!-- Inline Feedback Banner -->
    <div
      v-if="statusMessage"
      role="alert"
      aria-live="polite"
      class="rounded-md border p-3 text-xs font-medium transition"
      :class="isError ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300' : 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300'"
    >
      {{ statusMessage }}
    </div>

    <!-- Full-width yellow save -->
    <button
      type="submit"
      :disabled="loading || !canManageSettings"
      class="h-12 w-full rounded-lg bg-primary text-sm font-bold text-on-primary shadow-xs transition hover:bg-primary/90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
    >
      {{ loading ? (t('adm.saving')) : (t('adm.saveChanges')) }}
    </button>
    <div class="flex items-center justify-center gap-3 text-[11px]">
      <span :class="dirty ? 'text-amber-600 dark:text-amber-400' : 'text-neutral-400'">
        {{ dirty ? (t('adm.unsaved')) : (t('adm.saved')) }}
      </span>
      <button
        v-if="dirty"
        type="button"
        class="font-semibold text-neutral-500 underline-offset-2 hover:underline dark:text-neutral-400"
        @click="reset"
      >
        {{ t('adm.reset') }}
      </button>
      <span v-if="missingArCount > 0" class="font-medium text-amber-600 dark:text-amber-400">
        {{ `${missingArCount} Arabic field${missingArCount > 1 ? 's' : ''} empty while English is filled.` }}
      </span>
    </div>
  </form>
</template>
