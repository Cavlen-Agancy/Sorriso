<script setup lang="ts">
import { Loader2, Trash2, UploadCloud, Video } from 'lucide-vue-next'

interface HomeReel {
  id: string
  videoPath: string
  posterPath: string | null
  titleAr: string | null
  titleEn: string | null
  sortOrder: number
  isActive: boolean
}

const { t } = useI18n()
const fetch = useRequestFetch()
const toast = useAdminToast()
const { confirm: confirmDialog } = useAdminConfirm()
const canManage = useAdminCan('settings.business')

const { data, refresh, pending } = await useAsyncData('admin-home-media', () =>
  fetch<{
    heroVideoPath: string | null
    heroVideoPosterPath: string | null
    maxReels: number
    reels: HomeReel[]
  }>('/api/admin/settings/media'),
)

const heroVideo = computed(() => data.value?.heroVideoPath || '')
const heroPoster = computed(() => data.value?.heroVideoPosterPath || undefined)
const reels = computed(() => data.value?.reels || [])
const maxReels = computed(() => data.value?.maxReels ?? 3)
const canAddReel = computed(() => reels.value.length < maxReels.value)

const heroUploading = ref(false)
const reelUploading = ref(false)
const savingId = ref<string | null>(null)
const deletingId = ref<string | null>(null)
const heroDragOver = ref(false)

function errorText(e: any): string {
  return e?.data?.message || e?.data?.statusMessage || ''
}

async function uploadHero(file: File) {
  if (!canManage.value || heroUploading.value) return
  heroUploading.value = true
  try {
    const fd = new FormData()
    fd.append('video', file)
    await $fetch('/api/admin/settings/hero-video', { method: 'POST', body: fd })
    await refresh()
    toast.success(t('admin.media.saved'), '')
  }
  catch (e: any) {
    toast.error(t('admin.media.uploadFailed'), errorText(e))
  }
  finally {
    heroUploading.value = false
  }
}

function onPickHero(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (file) void uploadHero(file)
}

function onDropHero(e: DragEvent) {
  e.preventDefault()
  heroDragOver.value = false
  const file = e.dataTransfer?.files?.[0]
  if (file) void uploadHero(file)
}

async function removeHero() {
  if (!canManage.value) return
  const ok = await confirmDialog({
    title: t('admin.media.removeConfirmTitle'),
    message: t('admin.media.removeConfirmMessage'),
  })
  if (!ok) return
  try {
    await $fetch('/api/admin/settings/hero-video', { method: 'DELETE' })
    await refresh()
    toast.success(t('admin.media.saved'), '')
  }
  catch (e: any) {
    toast.error(t('admin.media.saveFailed'), errorText(e))
  }
}

async function uploadReel(file: File) {
  if (!canManage.value || reelUploading.value || !canAddReel.value) return
  reelUploading.value = true
  try {
    const fd = new FormData()
    fd.append('video', file)
    await $fetch('/api/admin/settings/reels', { method: 'POST', body: fd })
    await refresh()
    toast.success(t('admin.media.saved'), '')
  }
  catch (e: any) {
    toast.error(t('admin.media.uploadFailed'), errorText(e))
  }
  finally {
    reelUploading.value = false
  }
}

function onPickReel(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (file) void uploadReel(file)
}

async function saveReel(reel: HomeReel, patch: Partial<Pick<HomeReel, 'titleAr' | 'titleEn' | 'isActive'>>) {
  if (!canManage.value || savingId.value === reel.id) return
  savingId.value = reel.id
  try {
    await $fetch(`/api/admin/settings/reels/${reel.id}`, { method: 'PUT', body: patch })
    await refresh()
  }
  catch (e: any) {
    toast.error(t('admin.media.saveFailed'), errorText(e))
  }
  finally {
    savingId.value = null
  }
}

async function removeReel(reel: HomeReel) {
  if (!canManage.value || deletingId.value === reel.id) return
  const ok = await confirmDialog({
    title: t('admin.media.deleteReelTitle'),
    message: t('admin.media.deleteReelMsg'),
  })
  if (!ok) return
  deletingId.value = reel.id
  try {
    await $fetch(`/api/admin/settings/reels/${reel.id}`, { method: 'DELETE' })
    await refresh()
    toast.success(t('admin.media.saved'), '')
  }
  catch (e: any) {
    toast.error(t('admin.media.saveFailed'), errorText(e))
  }
  finally {
    deletingId.value = null
  }
}
</script>

<template>
  <div class="space-y-6">
    <!-- Hero film -->
    <section class="rounded-md border bg-white p-4 shadow-xs dark:bg-neutral-900" :style="{ borderColor: 'var(--color-border)' }">
      <div class="mb-3 flex items-center gap-2">
        <Video class="h-4 w-4 text-primary" aria-hidden="true" />
        <h2 class="font-heading text-base font-bold text-neutral-900 dark:text-neutral-100">
          {{ t('admin.media.heroTitle') }}
        </h2>
      </div>
      <p class="mb-3 text-xs text-neutral-500 dark:text-neutral-400">
        {{ t('admin.media.heroDesc') }}
      </p>

      <div class="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div class="w-full max-w-[320px] overflow-hidden rounded-md border bg-neutral-100 dark:bg-bg" :style="{ borderColor: 'var(--color-border)' }">
          <video
            v-if="heroVideo"
            :key="heroVideo"
            :src="heroVideo"
            :poster="heroPoster"
            class="aspect-[4/5] w-full object-cover"
            muted
            loop
            playsinline
            controls
            preload="metadata"
          />
          <div v-else class="flex aspect-[4/5] w-full flex-col items-center justify-center gap-2 px-4 text-center">
            <Video class="h-7 w-7 text-neutral-400" aria-hidden="true" />
            <p class="text-[11px] leading-relaxed text-neutral-500 dark:text-neutral-400">
              {{ t('admin.media.heroEmpty') }}
            </p>
          </div>
        </div>

        <div class="flex-1 space-y-3">
          <label
            class="group flex cursor-pointer items-center gap-3 rounded-md border border-dashed p-3 transition-colors hover:border-primary hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
            :class="{ 'pointer-events-none opacity-50': !canManage || heroUploading }"
            :style="{ borderColor: heroDragOver ? 'rgb(var(--primary))' : 'var(--color-border)' }"
            @dragover.prevent="heroDragOver = true"
            @dragleave="heroDragOver = false"
            @drop="onDropHero"
          >
            <span class="flex h-12 w-16 shrink-0 items-center justify-center rounded bg-neutral-100 text-neutral-400 dark:bg-bg">
              <Loader2 v-if="heroUploading" class="h-5 w-5 animate-spin" aria-hidden="true" />
              <UploadCloud v-else class="h-5 w-5" aria-hidden="true" />
            </span>
            <span class="text-xs font-semibold text-neutral-600 dark:text-neutral-300">
              {{ heroVideo ? t('admin.media.replaceVideo') : t('admin.media.uploadVideo') }}
            </span>
            <input type="file" accept="video/mp4,video/webm,video/ogg" class="hidden" :disabled="!canManage || heroUploading" @change="onPickHero" />
          </label>

          <p class="text-[11px] leading-relaxed text-neutral-500 dark:text-neutral-400">
            {{ t('admin.media.videoHint') }}
          </p>

          <button
            v-if="heroVideo"
            type="button"
            class="inline-flex h-11 items-center gap-1.5 rounded border border-rose-300 bg-rose-50 px-3.5 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300"
            :disabled="!canManage"
            @click="removeHero"
          >
            <Trash2 class="h-3.5 w-3.5" aria-hidden="true" />
            <span>{{ t('admin.media.removeHero') }}</span>
          </button>
        </div>
      </div>
    </section>

    <!-- Reels -->
    <section class="rounded-md border bg-white p-4 shadow-xs dark:bg-neutral-900" :style="{ borderColor: 'var(--color-border)' }">
      <div class="mb-3 flex items-center gap-2">
        <Video class="h-4 w-4 text-primary" aria-hidden="true" />
        <h2 class="font-heading text-base font-bold text-neutral-900 dark:text-neutral-100">
          {{ t('admin.media.reelsTitle') }}
        </h2>
      </div>
      <p class="mb-3 text-xs text-neutral-500 dark:text-neutral-400">
        {{ t('admin.media.reelsDesc') }}
      </p>

      <div v-if="pending" class="grid gap-3 sm:grid-cols-3">
        <div v-for="i in maxReels" :key="i" class="h-56 animate-pulse rounded-md border border-border bg-surface" />
      </div>

      <div v-else class="grid gap-3 sm:grid-cols-3">
        <div
          v-for="(reel, i) in reels"
          :key="reel.id"
          class="rounded-md border bg-surface p-2.5"
          :style="{ borderColor: 'var(--color-border)' }"
        >
          <div class="relative overflow-hidden rounded-sm bg-black/80">
            <video
              :src="reel.videoPath"
              :poster="reel.posterPath || undefined"
              class="aspect-[9/16] w-full object-cover"
              muted
              loop
              playsinline
              controls
              preload="metadata"
            />
            <span
              v-if="!reel.isActive"
              class="absolute inset-x-0 bottom-0 bg-black/60 px-1 py-0.5 text-center text-[10px] font-bold uppercase tracking-wider text-white"
            >{{ t('ui.off') }}</span>
          </div>

          <p class="mt-2 text-[11px] font-bold uppercase tracking-[0.12em] text-neutral-500 dark:text-neutral-400">
            {{ t('admin.media.reelSlot', { n: i + 1 }) }}
          </p>

          <label class="mt-2 block">
            <span class="mb-1 block text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">{{ t('admin.media.reelTitleAr') }}</span>
            <input
              :value="reel.titleAr || ''"
              type="text"
              maxlength="120"
              dir="rtl"
              :disabled="!canManage || savingId === reel.id"
              class="h-11 w-full rounded-md border bg-transparent px-2.5 text-xs focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
              :style="{ borderColor: 'var(--color-border)' }"
              @change="saveReel(reel, { titleAr: ($event.target as HTMLInputElement).value })"
            />
          </label>
          <label class="mt-2 block">
            <span class="mb-1 block text-[11px] font-semibold text-neutral-500 dark:text-neutral-400">{{ t('admin.media.reelTitleEn') }}</span>
            <input
              :value="reel.titleEn || ''"
              type="text"
              maxlength="120"
              dir="ltr"
              :disabled="!canManage || savingId === reel.id"
              class="h-11 w-full rounded-md border bg-transparent px-2.5 text-xs focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-50"
              :style="{ borderColor: 'var(--color-border)' }"
              @change="saveReel(reel, { titleEn: ($event.target as HTMLInputElement).value })"
            />
          </label>

          <label class="mt-2 inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-neutral-700 dark:text-neutral-300">
            <input
              type="checkbox"
              :checked="reel.isActive"
              :disabled="!canManage || savingId === reel.id"
              class="h-4 w-4 rounded accent-primary disabled:opacity-50"
              @change="saveReel(reel, { isActive: ($event.target as HTMLInputElement).checked })"
            />
            <span>{{ t('admin.media.reelActive') }}</span>
          </label>

          <button
            type="button"
            class="mt-3 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded border border-rose-300 bg-rose-50 px-3 text-xs font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300"
            :disabled="!canManage || deletingId === reel.id"
            @click="removeReel(reel)"
          >
            <Loader2 v-if="deletingId === reel.id" class="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            <Trash2 v-else class="h-3.5 w-3.5" aria-hidden="true" />
            <span>{{ t('admin.media.deleteReel') }}</span>
          </button>
        </div>

        <label
          v-if="canAddReel"
          class="flex min-h-[240px] cursor-pointer flex-col items-center justify-center gap-2 rounded-md border border-dashed p-4 text-center transition-colors hover:border-primary hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
          :class="{ 'pointer-events-none opacity-50': !canManage || reelUploading }"
          :style="{ borderColor: 'var(--color-border)' }"
        >
          <Loader2 v-if="reelUploading" class="h-6 w-6 animate-spin text-neutral-400" aria-hidden="true" />
          <UploadCloud v-else class="h-6 w-6 text-neutral-400" aria-hidden="true" />
          <span class="text-xs font-bold text-neutral-600 dark:text-neutral-300">
            {{ reelUploading ? t('admin.media.uploading') : t('admin.media.addReel') }}
          </span>
          <span class="text-[11px] leading-relaxed text-neutral-500 dark:text-neutral-400">
            {{ t('admin.media.reelEmpty') }}
          </span>
          <input type="file" accept="video/mp4,video/webm,video/ogg" class="hidden" :disabled="!canManage || reelUploading" @change="onPickReel" />
        </label>
      </div>

      <p v-if="!pending && !canAddReel" class="mt-2 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
        {{ t('admin.media.maxReached') }}
      </p>
    </section>
  </div>
</template>
