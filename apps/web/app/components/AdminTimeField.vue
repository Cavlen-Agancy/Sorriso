<script setup lang="ts">
/**
 * Admin time field, the time twin of AdminDateField: a 12-hour, language-correct
 * label over an invisible native time input that keeps an "HH:mm" value.
 */
const props = withDefaults(
  defineProps<{
    modelValue: string
    label?: string
    placeholder?: string
    disabled?: boolean
    step?: string
    inputId?: string
  }>(),
  { modelValue: '', label: '', placeholder: '', disabled: false, step: '900', inputId: '' },
)

const emit = defineEmits<{
  (event: 'update:modelValue', value: string): void
  (event: 'change', value: string): void
}>()

const { locale } = useAdminI18n()
const native = ref<HTMLInputElement | null>(null)
const localeTag = computed(() => (locale.value === 'ar' ? 'ar-EG' : 'en-GB'))

const display = computed(() => {
  const value = (props.modelValue || '').slice(0, 5)
  if (!/^\d{2}:\d{2}$/.test(value)) return props.placeholder || ''
  const [hour, minute] = value.split(':').map(Number)
  return new Intl.DateTimeFormat(localeTag.value, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(2026, 0, 1, hour as number, minute as number)))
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
  <div class="adm-timefield">
    <button
      :id="inputId || undefined"
      type="button"
      class="adm-input adm-timefield-btn"
      :class="{ 'is-empty': !modelValue }"
      :disabled="disabled"
      :aria-label="label || undefined"
      @click="openNative"
    >
      <span>{{ display }}</span>
      <span class="adm-timefield-icon" aria-hidden="true">▾</span>
    </button>
    <input
      ref="native"
      class="adm-timefield-native"
      type="time"
      tabindex="-1"
      :step="step"
      :value="modelValue"
      :disabled="disabled"
      :aria-label="label || undefined"
      @input="onInput"
      @change="onInput"
    >
  </div>
</template>

<style scoped>
.adm-timefield { position: relative; width: 100%; }
.adm-timefield-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  width: 100%;
  text-align: start;
  cursor: pointer;
}
.adm-timefield-btn.is-empty span { color: var(--adm-muted, #6b7c88); font-weight: 500; }
.adm-timefield-btn:disabled { cursor: not-allowed; opacity: 0.6; }
.adm-timefield-icon { flex: none; font-size: 10px; color: var(--adm-muted, #6b7c88); }
.adm-timefield-native {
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
