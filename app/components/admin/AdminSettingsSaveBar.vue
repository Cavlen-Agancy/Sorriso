<script setup lang="ts">
import { Check, RotateCcw, Save } from 'lucide-vue-next'

const props = withDefaults(defineProps<{
  loading?: boolean
  dirty?: boolean
  /** Extra disable condition (e.g. missing manage permission). */
  disabled?: boolean
  saveLabel?: string
  savingLabel?: string
  resetLabel?: string
}>(), {
  loading: false,
  dirty: false,
  disabled: false,
  saveLabel: '',
  savingLabel: '',
  resetLabel: '',
})

defineEmits<{
  (e: 'reset'): void
}>()

const { t, locale } = useI18n()
</script>

<template>
  <div class="sticky bottom-0 -mx-1 border-t bg-white/95 px-1 py-3 backdrop-blur transition-colors dark:bg-bg/95" :style="{ borderColor: 'var(--color-border)' }">
    <div class="flex flex-wrap items-center gap-3">
      <!-- Dirty / pristine indicator -->
      <span
        class="inline-flex items-center gap-1.5 text-[11px] font-medium"
        :class="dirty ? 'text-amber-600 dark:text-amber-400' : 'text-neutral-400 dark:text-neutral-500'"
        role="status"
      >
        <span
          class="h-2 w-2 rounded-full"
          :class="dirty ? 'bg-amber-500' : 'bg-emerald-500'"
          aria-hidden="true"
        />
        <span v-if="dirty">{{ t('adm.unsaved') }}</span>
        <span v-else class="inline-flex items-center gap-1">
          <Check class="h-3 w-3" aria-hidden="true" />
          {{ t('adm.saved') }}
        </span>
      </span>

      <span class="ms-auto" />

      <slot name="hint" />

      <button
        v-if="dirty"
        type="button"
        class="inline-flex h-11 items-center gap-1.5 rounded-md border px-4 text-xs font-semibold text-neutral-600 transition-colors hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
        @click="$emit('reset')"
      >
        <RotateCcw class="h-3.5 w-3.5" aria-hidden="true" />
        <span>{{ resetLabel || t('adm.reset') }}</span>
      </button>

      <button
        type="submit"
        :disabled="loading || !dirty || disabled"
        class="inline-flex h-11 items-center gap-1.5 rounded-md bg-primary px-6 text-xs font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Save class="h-3.5 w-3.5" aria-hidden="true" />
        <span>{{ loading ? (savingLabel || t('adm.saving')) : (saveLabel || t('adm.save')) }}</span>
      </button>
    </div>
  </div>
</template>
