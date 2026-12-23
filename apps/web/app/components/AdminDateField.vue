<script setup lang="ts">
/**
 * Admin date field. Shows the date in the dashboard language (Arabic-Indic digits
 * and d/m/y order in Arabic) while the value stays an ISO yyyy-mm-dd string, and
 * opens the browser's own date picker from the visible button. The native input
 * is present but never shows its mm/dd/yyyy text.
 */
const props = withDefaults(
  defineProps<{
    modelValue: string
    label?: string
    placeholder?: string
    disabled?: boolean
    min?: string
    max?: string
    inputId?: string
  }>(),
  { modelValue: '', label: '', placeholder: '', disabled: false, min: '', max: '', inputId: '' },
)

const emit = defineEmits<{
  (event: 'update:modelValue', value: string): void
  (event: 'change', value: string): void
}>()

const { locale } = useAdminI18n()
const native = ref<HTMLInputElement | null>(null)
const localeTag = computed(() => (locale.value === 'ar' ? 'ar-EG' : 'en-GB'))

const display = computed(() => {
  const iso = (props.modelValue || '').slice(0, 10)
  if (!iso) return props.placeholder || ''
  const [year, month, day] = iso.split('-').map(Number)
  if (!year || !month || !day) return props.placeholder || ''
  return new Intl.DateTimeFormat(localeTag.value, {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day, 12)))
})

function openNative() {
  const input = native.value
  if (!input || props.disabled) return
  try {
    if (typeof input.showPicker === 'function') input.showPicker()
    else input.click()
  } catch {
    input.focus()
    input.click()
  }
}

function onInput(event: Event) {
  const value = (event.target as HTMLInputElement).value
  emit('update:modelValue', value)
  emit('change', value)
}
</script>

<template>
  <div class="adm-datefield">
    <button
      :id="inputId || undefined"
      type="button"
      class="adm-input adm-datefield-btn"
      :class="{ 'is-empty': !modelValue }"
      :disabled="disabled"
      :aria-label="label || undefined"
      @click="openNative"
    >
      <span>{{ display }}</span>
      <span class="adm-datefield-icon" aria-hidden="true">▾</span>
    </button>
    <input
      ref="native"
      class="adm-datefield-native"
      type="date"
      tabindex="-1"
      :value="modelValue"
      :min="min || undefined"
      :max="max || undefined"
      :disabled="disabled"
      :aria-label="label || undefined"
      @input="onInput"
      @change="onInput"
    >
  </div>
</template>

<style scoped>
.adm-datefield { position: relative; width: 100%; }
.adm-datefield-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  text-align: start;
  cursor: pointer;
}
.adm-datefield-btn.is-empty span { color: var(--adm-muted, #6b7c88); font-weight: 500; }
.adm-datefield-btn:disabled { cursor: not-allowed; opacity: 0.6; }
.adm-datefield-icon { flex: none; font-size: 10px; color: var(--adm-muted, #6b7c88); }
.adm-datefield-native {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  padding: 0;
  border: 0;
  opacity: 0;
  pointer-events: none;
}
</style>
