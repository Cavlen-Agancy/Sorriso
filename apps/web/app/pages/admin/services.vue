<script setup lang="ts">
definePageMeta({ layout: 'admin2', middleware: 'admin-auth', perm: 'MANAGE_SERVICES' })

interface ServiceDto {
  id: string
  slug: string
  nameAr: string
  nameEn: string
  descriptionAr: string | null
  descriptionEn: string | null
  durationMinutes: number
  price: number | null
  imageUrl: string | null
  isActive: boolean
  sortOrder: number
}

const api = useApi()
const { t, locale: adminLocale, serviceName, num, errorText } = useAdminI18n()

// Each dashboard page names itself in the browser tab.
useHead({ title: () => `${t('svcTitle')} · ${t('brand')}` })
const { errors, check, clear: clearErrors, focusFirst } = useAdminFormErrors()
const formEl = ref<HTMLFormElement | null>(null)
const { can } = useAdminAuth()
const { locale } = useI18n()

const services = ref<ServiceDto[]>([])
const loading = ref(true)
const error = ref('')
const saving = ref(false)
const editing = ref<Partial<ServiceDto> | null>(null)

async function load() {
  loading.value = true
  error.value = ''
  try {
    const result = await api.get<{ services: ServiceDto[] }>('/admin/services', { includeInactive: true })
    services.value = result.services
  } catch (err) {
    error.value = errorText(err)
  } finally {
    loading.value = false
  }
}

function newService() {
  clearErrors()
  editing.value = { nameAr: '', nameEn: '', durationMinutes: 30, price: null, isActive: true, sortOrder: services.value.length + 1 }
}

function edit(service: ServiceDto) {
  clearErrors()
  editing.value = { ...service }
}

async function save() {
  if (!editing.value) return
  const ok = check({
    nameAr: { value: editing.value.nameAr, label: t('svcNameAr') },
    nameEn: { value: editing.value.nameEn, label: t('svcNameEn') },
    durationMinutes: { value: editing.value.durationMinutes, label: t('svcDurationMin'), kind: 'number', min: 5 },
  })
  if (!ok) {
    await focusFirst(formEl.value)
    return
  }
  saving.value = true
  error.value = ''
  try {
    const payload = {
      nameAr: editing.value.nameAr,
      nameEn: editing.value.nameEn,
      descriptionAr: editing.value.descriptionAr ?? null,
      descriptionEn: editing.value.descriptionEn ?? null,
      durationMinutes: Number(editing.value.durationMinutes),
      price: editing.value.price === null || editing.value.price === undefined ? null : Number(editing.value.price),
      isActive: Boolean(editing.value.isActive),
      sortOrder: Number(editing.value.sortOrder ?? 0),
    }
    if (editing.value.id) await api.patch(`/admin/services/${editing.value.id}`, payload)
    else await api.post('/admin/services', payload)
    editing.value = null
    await load()
  } catch (err) {
    error.value = errorText(err)
  } finally {
    saving.value = false
  }
}

async function archive(service: ServiceDto) {
  const label = serviceName(service)
  if (!confirm(`${t('svcConfirmDeactivate')} “${label}”? ${t('svcConfirmNote')}`)) return
  try {
    await api.del(`/admin/services/${service.id}`)
    await load()
  } catch (err) {
    error.value = errorText(err)
  }
}

onMounted(load)
</script>

<template>
  <div>
    <header class="adm-page-head items-center">
      <div>
        <h1 class="adm-page-title">{{ t('svcTitle') }}</h1>
        <p class="adm-page-sub">{{ t('svcSub') }}</p>
      </div>
      <button v-if="can('MANAGE_SERVICES')" class="adm-btn adm-btn--primary" @click="newService">{{ t('svcNew') }}</button>
    </header>

    <p v-if="error" class="adm-alert adm-alert--error mb-3">{{ error }}</p>

    <div class="adm-card overflow-x-auto">
      <AdminSkeleton v-if="loading" variant="table" :rows="6" :columns="5" />
      <table v-else class="adm-table">
        <thead><tr><th>{{ t('svcName') }}</th><th>{{ t('svcDuration') }}</th><th>{{ t('svcPrice') }}</th><th>{{ t('svcOrder') }}</th><th>{{ t('colStatus') }}</th><th /></tr></thead>
        <tbody>
          <tr v-for="service in services" :key="service.id">
            <td :data-label="t('svcName')">
              <p class="font-semibold">{{ serviceName(service) }}</p>
              <p class="text-xs adm-muted">{{ service.slug }}</p>
            </td>
            <td :data-label="t('svcDuration')">{{ num(service.durationMinutes) }} {{ t('apMin') }}</td>
            <td :data-label="t('svcPrice')">{{ service.price === null ? '—' : num(service.price) }}</td>
            <td :data-label="t('svcOrder')">{{ num(service.sortOrder) }}</td>
            <td :data-label="t('colStatus')">
              <span class="adm-badge" :class="service.isActive ? 'adm-badge--confirmed' : 'adm-tint adm-muted'">
                {{ service.isActive ? t('svcActive') : t('svcInactive') }}
              </span>
            </td>
            <td class="text-end" data-label="">
              <button v-if="can('MANAGE_SERVICES')" class="adm-btn !px-2.5 !py-1 text-xs" @click="edit(service)">{{ t('svcEdit') }}</button>
              <button v-if="can('MANAGE_SERVICES') && service.isActive" class="adm-btn adm-btn--danger ms-1 !px-2.5 !py-1 text-xs" @click="archive(service)">{{ t('svcDeactivate') }}</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="editing" class="adm-modal-backdrop flex items-center justify-center p-4" @click.self="editing = null">
      <form ref="formEl" class="adm-modal w-full max-w-[520px] p-6" novalidate @submit.prevent="save">
        <h2 class="mb-4 text-lg font-bold">{{ editing.id ? t('svcEditTitle') : t('svcNewTitle') }}</h2>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="adm-label">{{ t('svcNameAr') }} *</label>
            <input v-model="editing.nameAr" class="adm-input" :class="{ 'is-invalid': errors.nameAr }" data-field="nameAr">
            <p v-if="errors.nameAr" class="adm-field-error" role="alert">{{ errors.nameAr }}</p>
          </div>
          <div>
            <label class="adm-label">{{ t('svcNameEn') }} *</label>
            <input v-model="editing.nameEn" class="adm-input" dir="ltr" :class="{ 'is-invalid': errors.nameEn }" data-field="nameEn">
            <p v-if="errors.nameEn" class="adm-field-error" role="alert">{{ errors.nameEn }}</p>
          </div>
          <div class="col-span-2">
            <label class="adm-label">{{ t('svcDescAr') }}</label>
            <textarea v-model="editing.descriptionAr as string" class="adm-input" rows="2" />
          </div>
          <div class="col-span-2">
            <label class="adm-label">{{ t('svcDescEn') }}</label>
            <textarea v-model="editing.descriptionEn as string" class="adm-input" dir="ltr" rows="2" />
          </div>
          <div>
            <label class="adm-label">{{ t('svcDurationMin') }} *</label>
            <input v-model="editing.durationMinutes" class="adm-input" :class="{ 'is-invalid': errors.durationMinutes }" data-field="durationMinutes" type="number" min="5" step="5">
            <p v-if="errors.durationMinutes" class="adm-field-error" role="alert">{{ errors.durationMinutes }}</p>
          </div>
          <div>
            <label class="adm-label">{{ t('svcPriceOptional') }}</label>
            <input v-model="editing.price" class="adm-input" type="number" min="0" step="1">
          </div>
          <div>
            <label class="adm-label">{{ t('svcOrderLabel') }}</label>
            <input v-model="editing.sortOrder" class="adm-input" type="number" min="0">
          </div>
          <label class="mt-6 flex items-center gap-2 text-sm font-semibold">
            <input v-model="editing.isActive" type="checkbox"> {{ t('svcActive') }}
          </label>
        </div>
        <div class="mt-5 flex justify-end gap-2">
          <button type="button" class="adm-btn" @click="editing = null">{{ t('apCancel') }}</button>
          <button type="submit" class="adm-btn adm-btn--primary" :disabled="saving">{{ saving ? t('svcSaving') : t('svcSave') }}</button>
        </div>
      </form>
    </div>
  </div>
</template>
