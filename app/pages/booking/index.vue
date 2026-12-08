<script setup lang="ts">
definePageMeta({ layout: 'home' })

const localePath = useLocalePath()

// The footer and the CTA buttons point at /booking, but the real pages live at
// /booking/<service>. Send visitors to the first bookable service instead of a 404.
const { data: services } = await useAsyncData('booking-index-services', () =>
  $fetch<{ slug: string, isActive?: boolean }[]>('/api/services').then(v => v ?? []).catch(() => []),
)

const first = (services.value || []).find(s => s?.slug && s?.isActive !== false)
await navigateTo(localePath(first ? `/booking/${first.slug}` : '/'), {
  redirect: { statusCode: 302 },
  replace: true,
})
</script>

<template>
  <div class="min-h-[50vh] bg-paper" />
</template>
