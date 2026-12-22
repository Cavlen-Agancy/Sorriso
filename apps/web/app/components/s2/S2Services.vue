<script setup lang="ts">
const props = withDefaults(defineProps<{
  services?: Array<{ slug: string, title: string, desc: string }>
  limit?: number
  withLink?: boolean
  asH1?: boolean
}>(), { limit: 0, withLink: true, asH1: false })

const { t, tm, rt } = useI18n()

const fallback = computed(() => {
  const list = tm('s2.services') as unknown
  if (!Array.isArray(list)) return [] as Array<{ slug: string, title: string, desc: string }>
  return list.map((item) => {
    const row = item as Record<string, unknown>
    return { slug: String(row.slug ?? ''), title: rt(row.title as never), desc: rt(row.desc as never) }
  })
})

const items = computed(() => {
  const list = props.services?.length ? props.services : fallback.value
  return props.limit ? list.slice(0, props.limit) : list
})
</script>

<template>
  <section class="section rule">
    <div class="shell">
      <div class="head-2col">
        <div>
          <span class="kicker">{{ t('s2.services_kicker') }}</span>
          <component :is="asH1 ? 'h1' : 'h2'" class="section-title section-title--lg">{{ t('s2.services_title') }}</component>
        </div>
        <p>{{ t('s2.services_intro') }}</p>
      </div>
      <div class="svc-grid">
        <article v-for="(s, i) in items" :id="s.slug" :key="s.slug" class="svc">
          <span class="svc-num">{{ String(i + 1).padStart(2, '0') }}</span>
          <div><h3>{{ s.title }}</h3><p>{{ s.desc }}</p></div>
        </article>
      </div>
      <div v-if="withLink" style="margin-top:40px">
        <NuxtLink class="link-arrow" to="/services">
          {{ t('s2.all_services') }}
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" /></svg>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
