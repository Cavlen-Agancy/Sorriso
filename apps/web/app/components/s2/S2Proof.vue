<script setup lang="ts">
const copy = useCopy()
const facts = computed(() => {
  const list = copy.value?.s2?.facts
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
