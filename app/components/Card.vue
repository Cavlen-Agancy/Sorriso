<script setup lang="ts">
interface Props {
  as?: string
  variant?: 'default' | 'surface' | 'dark' | 'outline'
  hover?: boolean
  padded?: boolean | 'sm' | 'md' | 'lg' | 'none'
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  as: 'div',
  variant: 'default',
  hover: false,
  padded: 'md',
  class: '',
})

const variantClasses = {
  default: 'bg-paper text-ink border border-line dark:bg-surface dark:text-white dark:border-border',
  surface: 'bg-surface text-ink border border-line dark:bg-surface dark:text-white dark:border-border',
  dark: 'bg-blue-900 text-white border border-white/10',
  outline: 'bg-transparent text-current border border-line dark:border-border',
}

const padClasses = {
  none: '',
  sm: 'p-4',
  md: 'p-6 sm:p-8',
  lg: 'p-8 sm:p-12',
}

const resolvedPadding = computed(() => {
  if (props.padded === true) return padClasses.md
  if (props.padded === false || props.padded === 'none') return ''
  if (typeof props.padded === 'string' && padClasses[props.padded] !== undefined) {
    return padClasses[props.padded]
  }
  return padClasses.md
})
</script>

<template>
  <component
    :is="as"
    class="rounded-md sm:rounded-lg transition-all duration-200"
    :class="[
      variantClasses[props.variant],
      resolvedPadding,
      hover ? 'hover:border-primary hover:shadow-md cursor-pointer' : '',
      props.class,
    ]"
  >
    <slot />
  </component>
</template>
