<script setup lang="ts">
import {
  Image as ImageIcon,
  Pencil,
  Plus,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-vue-next'
import { BANNER_PLACEMENTS, BANNER_STATIC_LINKS, BANNER_WIDTHS } from '~~/shared/constants/banners'

const { t, locale } = useI18n()
const toast = useAdminToast()
const fetch = useRequestFetch()

// ── Banners list ────────────────────────────────────────────────
const { data: bannersData, refresh: refreshBanners } = await useAsyncData('admin-banners', () =>
  fetch<{ banners: any[] }>('/api/admin/banners'),
)
const banners = computed(() => bannersData.value?.banners || [])
const deleting = ref('')

// ── Static link-target options ──
const linkOptions = computed(() => [
  ...BANNER_STATIC_LINKS.map(l => ({ ...l })),
])

// ── Banner form (modal) ─────────────────────────────────────────
const showModal = ref(false)
const editing = ref<any | null>(null)
const saving = ref(false)
const uploading = ref(false)
const formError = ref('')
const form = reactive({
  titleAr: '',
  titleEn: '',
  descriptionAr: '',
  descriptionEn: '',
  backgroundImagePath: '',
  buttonTextAr: '',
  buttonTextEn: '',
  buttonLinkValue: '',
  backgroundColor: '#0B1520',
  textColor: '#FFFFFF',
  placement: 'below_services' as string,
  widthPercent: 100,
  sortOrder: 0,
  isActive: true,
})

function openCreate() {
  editing.value = null
  Object.assign(form, {
    titleAr: '',
    titleEn: '',
    descriptionAr: '',
    descriptionEn: '',
    backgroundImagePath: '',
    buttonTextAr: '',
    buttonTextEn: '',
    buttonLinkValue: '',
    backgroundColor: '#0B1520',
    textColor: '#FFFFFF',
    placement: 'below_services',
    widthPercent: 100,
    sortOrder: (banners.value.length || 0) + 1,
    isActive: true,
  })
  formError.value = ''
  showModal.value = true
}

function openEdit(b: any) {
  editing.value = b
  Object.assign(form, {
    titleAr: b.titleAr || '',
    titleEn: b.titleEn || '',
    descriptionAr: b.descriptionAr || '',
    descriptionEn: b.descriptionEn || '',
    backgroundImagePath: b.backgroundImagePath || '',
    buttonTextAr: b.buttonTextAr || '',
    buttonTextEn: b.buttonTextEn || '',
    buttonLinkValue: b.buttonLinkValue || '',
    backgroundColor: b.backgroundColor || '#0B1520',
    textColor: b.textColor || '#FFFFFF',
    placement: b.placement || 'below_services',
    widthPercent: b.widthPercent || 100,
    sortOrder: b.sortOrder ?? 0,
    isActive: b.isActive !== false,
  })
  formError.value = ''
  showModal.value = true
}

async function onImageChange(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  uploading.value = true
  try {
    const fd = new FormData()
    fd.append('file', file)
    const res = await $fetch<{ path: string }>('/api/admin/banners/upload', { method: 'POST', body: fd })
    form.backgroundImagePath = res.path
  }
  catch (err: any) {
    toast.error(
      t('ban.uploadFailed'),
      err?.data?.message || t('ban.uploadFailed'),
    )
  }
  finally {
    uploading.value = false
    ;(e.target as HTMLInputElement).value = ''
  }
}

async function saveBanner() {
  if (!form.titleAr.trim() || !form.titleEn.trim()) {
    formError.value = t('ban.titleRequired')
    return}
  const link = linkOptions.value.find(o => o.value === form.buttonLinkValue)
  saving.value = true
  formError.value = ''
  try {
    const body = {
      titleAr: form.titleAr.trim(),
      titleEn: form.titleEn.trim(),
      descriptionAr: form.descriptionAr.trim() || undefined,
      descriptionEn: form.descriptionEn.trim() || undefined,
      backgroundImagePath: form.backgroundImagePath || undefined,
      buttonTextAr: form.buttonTextAr.trim() || undefined,
      buttonTextEn: form.buttonTextEn.trim() || undefined,
      buttonLinkType: link ? link.type : undefined,
      buttonLinkValue: form.buttonLinkValue || undefined,
      backgroundColor: form.backgroundColor || undefined,
      textColor: form.textColor || undefined,
      placement: form.placement,
      widthPercent: form.widthPercent,
      sortOrder: form.sortOrder,
      isActive: form.isActive,
    }
    if (editing.value) {
      await $fetch(`/api/admin/banners/${editing.value.id}`, { method: 'PUT', body })
    }
    else {
      await $fetch('/api/admin/banners', { method: 'POST', body })
    }
    showModal.value = false
    await refreshBanners()
    toast.success(t('ban.bannerSaved'))
  }
  catch (e: any) {
    formError.value = e?.data?.message || t('ban.saveFailed')
  }
  finally {
    saving.value = false
  }
}

const { confirm: confirmDialog } = useAdminConfirm()

async function deleteBanner(b: any) {
  const label = (b.titleEn || b.titleAr)
  const ok = await confirmDialog({
    title: `Delete banner "${label}"?`,
    message: t('ban.cannotUndo'),
  })
  if (!ok) return
  deleting.value = b.id
  try {
    await $fetch(`/api/admin/banners/${b.id}`, { method: 'DELETE' })
    await refreshBanners()
    toast.success(t('ban.bannerDeleted'))
  }
  catch (e: any) {
    toast.error(t('ban.deleteFailed'), e?.data?.message)
  }
  finally {
    deleting.value = ''
  }}

async function toggleActive(b: any) {
  try {
    await $fetch(`/api/admin/banners/${b.id}`, { method: 'PUT', body: { isActive: !b.isActive } })
    await refreshBanners()
  }
  catch (e: any) {
    toast.error(t('ban.updateFailed'), e?.data?.message)
  }
}

function placementLabel(v: string) {
  const p = BANNER_PLACEMENTS.find(x => x.value === v)
  if (!p) return v
  return p.labelEn}

const inputCls = 'h-10 w-full rounded-md border bg-white px-3 text-xs transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:bg-bg'
</script>

<template>
  <div>
    <div class="mb-4 flex flex-wrap items-center justify-end gap-2">
      <button
          type="button"
          class="inline-flex h-11 items-center gap-1.5 rounded-md bg-primary px-4 text-xs font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary/90"
          @click="openCreate"
        >
          <Plus class="h-4 w-4" aria-hidden="true" />
          <span>{{ t('ban.addBanner') }}</span>
        </button>
    </div>

    <!-- Banners list -->
    <div>
      <div class="overflow-hidden rounded-md border bg-white shadow-xs dark:bg-neutral-900" :style="{ borderColor: 'var(--color-border)' }">
        <div class="overflow-x-auto">
          <table class="w-full min-w-[720px] text-start text-sm">
            <thead class="sticky top-0 z-10">
              <tr class="border-b bg-neutral-50/75 text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:bg-neutral-800/40 dark:text-neutral-400" :style="{ borderColor: 'var(--color-border)' }">
                <th scope="col" class="px-4 py-3 text-start">{{ t('ban.banner') }}</th>
                <th scope="col" class="px-4 py-3 text-start">{{ t('ban.placement') }}</th>
                <th scope="col" class="px-4 py-3 text-center">{{ t('ban.width') }}</th>
                <th scope="col" class="px-4 py-3 text-center">{{ t('ban.status') }}</th>
                <th scope="col" class="px-4 py-3 text-end">{{ t('ban.actions') }}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-neutral-100 dark:divide-neutral-800/60">
              <tr v-for="bn in banners" :key="bn.id" class="transition-colors even:bg-neutral-50/50 even:dark:bg-neutral-800/30 hover:bg-neutral-50/60 dark:hover:bg-neutral-800/40">
                <td class="px-4 py-3">
                  <div class="flex items-center gap-3">
                    <div class="h-10 w-16 shrink-0 overflow-hidden rounded border bg-neutral-100 dark:bg-neutral-800" :style="{ borderColor: 'var(--color-border)' }">
                      <img v-if="bn.backgroundImagePath" :src="bn.backgroundImagePath" alt="" class="h-full w-full object-cover" loading="lazy" />
                      <ImageIcon v-else class="mx-auto mt-2 h-5 w-5 text-neutral-400" />
                    </div>
                    <div>
                      <p class="font-semibold text-neutral-900 dark:text-neutral-100">{{ (bn.titleEn || bn.titleAr)}}</p>
                      <p class="text-[11px] text-neutral-500">#{{ bn.sortOrder }}</p>
                    </div>
                  </div>
                </td>
                <td class="px-4 py-3 text-xs text-neutral-600 dark:text-neutral-300">{{ placementLabel(bn.placement) }}</td>
                <td class="px-4 py-3 text-center font-mono text-xs">{{ bn.widthPercent }}%</td>
                <td class="px-4 py-3 text-center">
                  <button
                    type="button"
                    class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors"
                    :class="bn.isActive ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300' : 'bg-neutral-100 text-neutral-600 border border-neutral-200 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-400'"
                    @click="toggleActive(bn)"
                  >
                    <span class="h-1.5 w-1.5 rounded-full" :class="bn.isActive ? 'bg-emerald-500' : 'bg-neutral-400'" />
                    <span>{{ bn.isActive ? ('Active') : ('Inactive') }}</span>
                  </button>
                </td>
                <td class="px-4 py-3 text-end">
                  <div class="flex items-center justify-end gap-1">
                    <button type="button" :title="'Edit'" :aria-label="'Edit'" class="inline-flex h-11 w-11 items-center justify-center rounded text-primary transition-colors hover:bg-primary/10 dark:text-neutral-400 dark:hover:bg-neutral-950/50" @click="openEdit(bn)">
                      <Pencil class="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button type="button" :disabled="deleting === bn.id" :title="t('ban.delete')" :aria-label="t('ban.delete')" class="inline-flex h-11 w-11 items-center justify-center rounded text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-40 dark:text-rose-400 dark:hover:bg-rose-950/40" @click="deleteBanner(bn)">
                      <Trash2 class="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-if="!banners.length" class="p-4">
          <AdminEmptyState
            :title="'No banners yet'"
            :description="'Add your first banner to feature it on the homepage.'"
            :icon="ImageIcon"
          />
        </div>
      </div>
    </div>

    <!-- Banner modal -->
    <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-xs" role="dialog" aria-modal="true" @click.self="showModal = false" @keydown.escape="showModal = false">
      <div class="my-8 max-h-[90vh] w-full max-w-[560px] overflow-y-auto rounded-lg border bg-white p-6 shadow-xl dark:bg-neutral-900" :style="{ borderColor: 'var(--color-border)' }">
        <div class="mb-5 flex items-center justify-between border-b pb-4" :style="{ borderColor: 'var(--color-border)' }">
          <h2 class="font-heading text-lg font-bold text-neutral-900 dark:text-neutral-100">
            {{ editing ? t('ban.editBanner') : t('ban.addBanner') }}
          </h2>
          <button type="button" class="flex h-11 w-11 items-center justify-center rounded-md text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800" @click="showModal = false" :aria-label="t('common.close')">
            <X class="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div v-if="formError" role="alert" class="mb-4 rounded-md border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
          {{ formError }}
        </div>
        <div class="space-y-4">
          <div class="grid gap-3 sm:grid-cols-2">
            <label class="block">
              <span class="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">{{ t('ban.titleEn') }}</span>
              <input v-model="form.titleEn" type="text" :class="inputCls" :style="{ borderColor: 'var(--color-border)' }" />
            </label>
            <label class="block">
              <span class="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">{{ t('ban.titleAr') }}</span>
              <input v-model="form.titleAr" type="text" dir="rtl" :class="inputCls" :style="{ borderColor: 'var(--color-border)' }" />
            </label>
          </div>
          <div class="grid gap-3 sm:grid-cols-2">
            <label class="block">
              <span class="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">{{ t('ban.descEn') }}</span>
              <textarea v-model="form.descriptionEn" rows="2" :class="inputCls" class="h-auto py-2" :style="{ borderColor: 'var(--color-border)' }" />
            </label>
            <label class="block">
              <span class="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">{{ t('ban.descAr') }}</span>
              <textarea v-model="form.descriptionAr" rows="2" dir="rtl" :class="inputCls" class="h-auto py-2" :style="{ borderColor: 'var(--color-border)' }" />
            </label>
          </div>
          <div>
            <span class="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">{{ t('ban.bgImage') }}</span>
            <div class="flex items-center gap-3">
              <div class="h-14 w-24 shrink-0 overflow-hidden rounded-md border bg-neutral-50 dark:bg-bg" :style="{ borderColor: 'var(--color-border)' }">
                <img v-if="form.backgroundImagePath" :src="form.backgroundImagePath" alt="" class="h-full w-full object-cover" loading="lazy" />
                <ImageIcon v-else class="mx-auto mt-4 h-5 w-5 text-neutral-400" />
              </div>
              <label class="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-neutral-300 px-3 py-1.5 text-xs font-semibold hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-800">
                <UploadCloud class="h-3.5 w-3.5" aria-hidden="true" />
                <span>{{ uploading ? '…' : ('Upload') }}</span>
                <input type="file" accept="image/*" class="hidden" @change="onImageChange" />
              </label>
            </div>
          </div>
          <div class="grid gap-3 sm:grid-cols-2">
            <label class="block">
              <span class="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">{{ t('ban.btnTextEn') }}</span>
              <input v-model="form.buttonTextEn" type="text" :class="inputCls" :style="{ borderColor: 'var(--color-border)' }" />
            </label>
            <label class="block">
              <span class="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">{{ t('ban.btnTextAr') }}</span>
              <input v-model="form.buttonTextAr" type="text" dir="rtl" :class="inputCls" :style="{ borderColor: 'var(--color-border)' }" />
            </label>
          </div>
          <label class="block">
            <span class="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">{{ t('ban.btnLink') }}</span>
            <select v-model="form.buttonLinkValue" class="h-11 w-full rounded-md border bg-transparent px-3 text-sm focus:border-primary focus:outline-none" :style="{ borderColor: 'var(--color-border)' }">
              <option value="">{{ t('ban.noButton') }}</option>
              <option v-for="o in linkOptions" :key="o.type + o.value" :value="o.value">
                {{ o.labelEn}}
              </option>
            </select>
          </label>
          <div class="grid gap-3 sm:grid-cols-2">
            <label class="block">
              <span class="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">{{ t('ban.bgColor') }}</span>
              <div class="flex items-center gap-2">
                <input v-model="form.backgroundColor" type="color" class="h-11 w-9 cursor-pointer rounded border border-neutral-300 p-0.5" />
                <input v-model="form.backgroundColor" type="text" placeholder="#0B1520" dir="ltr" :class="inputCls" />
              </div>
            </label>
            <label class="block">
              <span class="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">{{ t('ban.textColor') }}</span>
              <div class="flex items-center gap-2">
                <input v-model="form.textColor" type="color" class="h-11 w-9 cursor-pointer rounded border border-neutral-300 p-0.5" />
                <input v-model="form.textColor" type="text" placeholder="#FFFFFF" dir="ltr" :class="inputCls" />
              </div>
            </label>
          </div>
          <div class="grid gap-3 sm:grid-cols-3">
            <label class="block">
              <span class="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">{{ t('ban.placement') }}</span>
              <select v-model="form.placement" class="h-11 w-full rounded-md border bg-transparent px-3 text-sm focus:border-primary focus:outline-none" :style="{ borderColor: 'var(--color-border)' }">
                <option v-for="pl in BANNER_PLACEMENTS" :key="pl.value" :value="pl.value">
                  {{ pl.labelEn}}
                </option>
              </select>
            </label>
            <label class="block">
              <span class="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">{{ t('ban.width') }}</span>
              <select v-model.number="form.widthPercent" class="h-11 w-full rounded-md border bg-transparent px-3 text-sm focus:border-primary focus:outline-none" :style="{ borderColor: 'var(--color-border)' }">
                <option v-for="w in BANNER_WIDTHS" :key="w" :value="w">{{ w }}%</option>
              </select>
            </label>
            <label class="block">
              <span class="mb-1 block text-xs font-semibold text-neutral-700 dark:text-neutral-300">{{ t('ban.order') }}</span>
              <input v-model.number="form.sortOrder" type="number" class="h-11 w-full rounded-md border bg-transparent px-3 text-sm" :style="{ borderColor: 'var(--color-border)' }" />
            </label>
          </div>
          <label class="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-neutral-700 dark:text-neutral-300">
            <input v-model="form.isActive" type="checkbox" class="h-4 w-4 rounded accent-primary" />
            <span>{{ t('ban.activeVisible') }}</span>
          </label>
        </div>
        <div class="mt-6 flex items-center justify-end gap-2.5 border-t pt-4" :style="{ borderColor: 'var(--color-border)' }">
          <button type="button" class="h-11 rounded-md border px-4 text-xs font-semibold hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-800" @click="showModal = false">
            {{ t('ban.cancel') }}
          </button>
          <button type="button" :disabled="saving" class="inline-flex h-11 items-center gap-1.5 rounded-md bg-primary px-5 text-xs font-semibold text-on-primary hover:bg-primary/90 disabled:opacity-50" @click="saveBanner">
            <span>{{ saving ? ('Saving…') : ('Save Banner') }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
