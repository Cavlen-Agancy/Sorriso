<script setup lang="ts">
const { tm, rt } = useI18n()
const facts = computed(() => {
  const list = tm('s2.facts') as unknown
  if (!Array.isArray(list)) return []
  return list.map((pair) => (Array.isArray(pair) ? pair.map((item) => rt(item as never)) : [rt(pair as never), '']))
})
</script>

<template>
  <section class="proof rule">
    <div class="shell proof-grid">
      <div v-for="(f, i) in facts" :key="i" class="proof-item">
        <i /><strong>{{ f[0] }}</strong><span>{{ f[1] }}</span>
      </div>
    </div>
  </section>
</template>
