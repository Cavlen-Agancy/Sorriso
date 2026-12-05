<script setup lang="ts">
interface Props {
  variant?: 'solid' | 'cta' | 'accent' | 'outline' | 'ghost' | 'on-dark'
  size?: 'sm' | 'md' | 'lg'
  to?: string
  href?: string
  type?: 'button' | 'submit' | 'reset'
  disabled?: boolean
  loading?: boolean
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'solid',
  size: 'md',
  to: undefined,
  href: undefined,
  type: 'button',
  disabled: false,
  loading: false,
  class: '',
})

const sizeClasses = {
  sm: 'min-h-11 px-4 py-2 text-xs tracking-wider uppercase font-semibold',
  md: 'min-h-11 px-6 py-2.5 text-xs sm:text-sm tracking-wider uppercase font-semibold',
  lg: 'min-h-12 px-8 py-3 text-sm tracking-widest uppercase font-bold',
}

const variantClasses = {
  solid:
    'bg-brand-blue text-white hover:bg-blue-700 active:scale-[0.98] border border-brand-blue shadow-xs dark:bg-brand-blue dark:text-white dark:hover:bg-blue-700',
  cta:
    'bg-brand-yellow text-ink hover:bg-yellow-600 active:bg-yellow-700 active:scale-[0.98] border border-brand-yellow shadow-sm font-bold',
  accent:
    'bg-brand-yellow text-ink hover:bg-yellow-600 active:bg-yellow-700 active:scale-[0.98] border border-brand-yellow shadow-sm font-bold',
  outline:
    'bg-transparent text-brand-blue border border-brand-blue hover:bg-brand-blue/5 active:scale-[0.98] dark:text-white dark:border-white dark:hover:bg-white/10',
  ghost:
    'bg-transparent text-current hover:bg-black/5 active:scale-[0.98] border border-transparent dark:hover:bg-white/10',
  'on-dark':
    'bg-brand-yellow text-ink hover:bg-yellow-600 active:scale-[0.98] border border-brand-yellow font-bold',
}
</script>

<template>
  <NuxtLink
    v-if="to"
    :to="to"
    class="inline-flex items-center justify-center gap-2 rounded-full transition-colors duration-150 select-none"
    :class="[sizeClasses[props.size], variantClasses[props.variant], props.class]"
  >
    <span v-if="loading" class="h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-current opacity-40 border-t-transparent motion-reduce:animate-none" aria-hidden="true" />
    <slot />
  </NuxtLink>
  <a
    v-else-if="href"
    :href="href"
    class="inline-flex items-center justify-center gap-2 rounded-full transition-colors duration-150 select-none"
    :class="[sizeClasses[props.size], variantClasses[props.variant], props.class]"
    target="_blank"
    rel="noopener noreferrer"
  >
    <span v-if="loading" class="h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-current opacity-40 border-t-transparent motion-reduce:animate-none" aria-hidden="true" />
    <slot />
  </a>
  <button
    v-else
    :type="type"
    :disabled="disabled || loading"
    class="inline-flex items-center justify-center gap-2 rounded-full transition-colors duration-150 select-none disabled:opacity-40 disabled:cursor-not-allowed"
    :class="[sizeClasses[props.size], variantClasses[props.variant], props.class]"
  >
    <span v-if="loading" class="h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-current opacity-40 border-t-transparent motion-reduce:animate-none" aria-hidden="true" />
    <slot />
  </button>
</template>
