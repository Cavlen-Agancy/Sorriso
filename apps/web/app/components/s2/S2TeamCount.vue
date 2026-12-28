<script setup lang="ts">
const { t } = useI18n()
</script>

<template>
  <section class="team-count">
    <div class="shell team-count-inner">
      <span class="kicker">{{ t('s2.team_kicker') }}</span>
      <p v-if="t('s2.team_count_num')" class="team-count-num">{{ t('s2.team_count_num') }}</p>
      <p class="team-count-text" :class="{ 'team-count-text--lead': !t('s2.team_count_num') }">{{ t('s2.team_count_text') }}</p>
    </div>
  </section>
</template>
