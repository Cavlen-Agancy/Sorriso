<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <section class="section rule">
    <div class="shell vision-grid">
      <div>
        <span class="kicker">{{ t('s2.vision_title') }}</span>
        <p class="vision-statement" style="margin-top:18px">{{ t('s2.vision') }}</p>
      </div>
      <div class="vision-mission">
        <span class="kicker">{{ t('s2.mission_title') }}</span>
        <p style="margin-top:16px">{{ t('s2.mission') }}</p>
        <p class="values">{{ t('s2.values') }}</p>
      </div>
    </div>
  </section>
</template>
