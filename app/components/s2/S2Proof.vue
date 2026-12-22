<script setup lang="ts">
const { tm } = useI18n()
const facts = computed(() => {
  const list = tm('s2.facts') as Array<[string, string]> | string
  return Array.isArray(list) ? list : []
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
