<script setup lang="ts">
/**
 * The one empty state for the dashboard: a quiet icon, what is missing, and
 * what will put something here. Used instead of a bare grey sentence.
 */
withDefaults(defineProps<{ title: string; body?: string; icon?: 'calendar' | 'users' | 'search' }>(), {
  body: '',
  icon: 'calendar',
})
</script>

<template>
  <div class="adm-empty">
    <span class="adm-empty__icon" aria-hidden="true">
      <svg v-if="icon === 'users'" viewBox="0 0 24 24" fill="none">
        <path d="M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM17 4.2a3.5 3.5 0 0 1 0 6.6M21 19v-1a4 4 0 0 0-3-3.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
      <svg v-else-if="icon === 'search'" viewBox="0 0 24 24" fill="none">
        <circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="1.6" />
        <path d="m16 16 4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
      </svg>
      <svg v-else viewBox="0 0 24 24" fill="none">
        <path d="M5 7h14a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1zM8 3v4M16 3v4M4 11h16" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </span>
    <p class="adm-empty__title">{{ title }}</p>
    <p v-if="body" class="adm-empty__body">{{ body }}</p>
    <slot />
  </div>
</template>
