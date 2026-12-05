<script setup lang="ts">
interface Props {
  as?: string
  variant?: 'light' | 'dark' | 'surface' | 'paper' | 'sand' | 'blue' | 'black'
  padded?: 'tight' | 'normal' | 'loose' | 'none'
  hairline?: 'top' | 'bottom' | 'both' | 'none'
  id?: string
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  as: 'section',
  variant: 'light',
  padded: 'normal',
  hairline: 'none',
  id: undefined,
  class: '',
})

const variantClasses = {
  light: 'bg-paper text-ink dark:bg-bg dark:text-white',
  paper: 'bg-paper text-ink dark:bg-bg dark:text-white',
  surface: 'bg-sand text-ink dark:bg-surface dark:text-white',
  sand: 'bg-sand text-ink dark:bg-surface dark:text-white',
  blue: 'bg-blue-50 text-ink dark:bg-surface dark:text-white',
  dark: 'bg-blue-900 text-white',
  black: 'bg-blue-900 text-white',
}

const padClasses = {
  tight: 'py-10 sm:py-14',
  normal: 'py-16 sm:py-24',
  loose: 'py-20 sm:py-32',
  none: '',
}

const hairlineClasses = computed(() => {
  if (props.hairline === 'both') {
    return props.variant === 'dark' || props.variant === 'black'
      ? 'border-y border-white/10'
      : 'border-y border-line dark:border-white/10'
  }
  if (props.hairline === 'top') {
    return props.variant === 'dark' || props.variant === 'black'
      ? 'border-t border-white/10'
      : 'border-t border-line dark:border-white/10'
  }
  if (props.hairline === 'bottom') {
    return props.variant === 'dark' || props.variant === 'black'
      ? 'border-b border-white/10'
      : 'border-b border-line dark:border-white/10'
  }
  return ''
})
</script>

<template>
  <component
    :is="as"
    :id="id"
    :class="[variantClasses[props.variant], padClasses[props.padded], hairlineClasses, props.class]"
  >
    <slot />
  </component>
</template>
