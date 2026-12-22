<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin-auth' })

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
    error.value = (err as Error).message
  } finally {
    loading.value = false
  }
}

function newService() {
  editing.value = { nameAr: '', nameEn: '', durationMinutes: 30, price: null, isActive: true, sortOrder: services.value.length + 1 }
}

function edit(service: ServiceDto) {
  editing.value = { ...service }
}

async function save() {
  if (!editing.value) return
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
    error.value = (err as Error).message
  } finally {
    saving.value = false
  }
}

async function archive(service: ServiceDto) {
  if (!confirm(`Deactivate “${service.nameEn}”? Existing appointments keep their record.`)) return
  try {
    await api.del(`/admin/services/${service.id}`)
    await load()
  } catch (err) {
    error.value = (err as Error).message
  }
}

onMounted(load)
</script>

<template>
  <div>
    <header class="mb-5 flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold">Services</h1>
        <p class="text-sm text-ink-muted">Only active services can be booked on the website.</p>
      </div>
      <button v-if="can('MANAGE_SERVICES')" class="adm-btn adm-btn--primary" @click="newService">New service</button>
    </header>

    <p v-if="error" class="mb-3 rounded border border-[#f0c9c6] bg-[#FDECEA] p-3 text-sm text-[#8a1c14]">{{ error }}</p>

    <div class="adm-card overflow-x-auto">
      <p v-if="loading" class="p-6 text-sm text-ink-muted">Loading…</p>
      <table v-else class="adm-table">
        <thead><tr><th>Name</th><th>Duration</th><th>Price</th><th>Order</th><th>Status</th><th /></tr></thead>
        <tbody>
          <tr v-for="service in services" :key="service.id">
            <td>
              <p class="font-semibold">{{ locale === 'ar' ? service.nameAr : service.nameEn }}</p>
              <p class="text-xs text-ink-muted">{{ service.slug }}</p>
            </td>
            <td>{{ service.durationMinutes }} min</td>
            <td>{{ service.price === null ? '—' : service.price }}</td>
            <td>{{ service.sortOrder }}</td>
            <td>
              <span class="adm-badge" :class="service.isActive ? 'bg-[#D8F0E0] text-[#14532d]' : 'bg-sand text-ink-muted'">
                {{ service.isActive ? 'Active' : 'Inactive' }}
              </span>
            </td>
            <td class="text-end">
              <button v-if="can('MANAGE_SERVICES')" class="adm-btn !px-2.5 !py-1 text-xs" @click="edit(service)">Edit</button>
              <button v-if="can('MANAGE_SERVICES') && service.isActive" class="adm-btn adm-btn--danger ms-1 !px-2.5 !py-1 text-xs" @click="archive(service)">Deactivate</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="editing" class="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4" @click.self="editing = null">
      <form class="adm-card w-full max-w-[520px] p-5" @submit.prevent="save">
        <h2 class="mb-4 text-lg font-bold">{{ editing.id ? 'Edit service' : 'New service' }}</h2>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="adm-label">Name (Arabic)</label>
            <input v-model="editing.nameAr" class="adm-input" required>
          </div>
          <div>
            <label class="adm-label">Name (English)</label>
            <input v-model="editing.nameEn" class="adm-input" required>
          </div>
          <div class="col-span-2">
            <label class="adm-label">Description (Arabic)</label>
            <textarea v-model="editing.descriptionAr as string" class="adm-input" rows="2" />
          </div>
          <div class="col-span-2">
            <label class="adm-label">Description (English)</label>
            <textarea v-model="editing.descriptionEn as string" class="adm-input" rows="2" />
          </div>
          <div>
            <label class="adm-label">Duration (minutes)</label>
            <input v-model="editing.durationMinutes" class="adm-input" type="number" min="5" step="5" required>
          </div>
          <div>
            <label class="adm-label">Price (optional)</label>
            <input v-model="editing.price" class="adm-input" type="number" min="0" step="1">
          </div>
          <div>
            <label class="adm-label">Display order</label>
            <input v-model="editing.sortOrder" class="adm-input" type="number" min="0">
          </div>
          <label class="mt-6 flex items-center gap-2 text-sm font-semibold">
            <input v-model="editing.isActive" type="checkbox"> Active
          </label>
        </div>
        <div class="mt-5 flex justify-end gap-2">
          <button type="button" class="adm-btn" @click="editing = null">Cancel</button>
          <button type="submit" class="adm-btn adm-btn--primary" :disabled="saving">{{ saving ? 'Saving…' : 'Save' }}</button>
        </div>
      </form>
    </div>
  </div>
</template>
