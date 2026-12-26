<script setup lang="ts">
/**
 * Loading placeholder for the dashboard.
 *
 * It mirrors the shape of what is about to arrive — same row height, same card
 * padding, same number of columns — so the layout does not jump when the data
 * lands. Pure CSS animation, and it stops under prefers-reduced-motion.
 */
withDefaults(
  defineProps<{
    variant?: 'table' | 'cards' | 'stats' | 'form'
    rows?: number
    columns?: number
  }>(),
  { variant: 'table', rows: 6, columns: 5 },
)
</script>

<template>
  <div class="adm-skel" :class="`adm-skel--${variant}`" role="status" aria-live="polite" :aria-label="'loading'">
    <!-- rows of a data table, one bar per column -->
    <template v-if="variant === 'table'">
      <div v-for="row in rows" :key="row" class="adm-skel__row">
        <span
          v-for="col in columns"
          :key="col"
          class="adm-skel__bar"
          :style="{ width: `${[18, 26, 22, 16, 12, 10][col - 1] ?? 14}%` }"
        />
      </div>
    </template>

    <!-- a row of stat cards -->
    <template v-else-if="variant === 'stats'">
      <div v-for="card in 4" :key="card" class="adm-skel__stat">
        <span class="adm-skel__bar" style="width: 45%; height: 11px" />
        <span class="adm-skel__bar" style="width: 26%; height: 26px" />
        <span class="adm-skel__bar" style="width: 60%; height: 11px" />
      </div>
    </template>

    <!-- stacked cards, as the tables become on a phone -->
    <template v-else-if="variant === 'cards'">
      <div v-for="card in rows" :key="card" class="adm-skel__card">
        <span class="adm-skel__bar" style="width: 34%; height: 13px" />
        <span class="adm-skel__bar" style="width: 62%" />
        <span class="adm-skel__bar" style="width: 48%" />
      </div>
    </template>

    <!-- a form: label plus field, repeated -->
    <template v-else>
      <div v-for="field in rows" :key="field" class="adm-skel__field">
        <span class="adm-skel__bar" style="width: 22%; height: 11px" />
        <span class="adm-skel__bar" style="width: 100%; height: 40px" />
      </div>
    </template>
  </div>
</template>
