<script setup lang="ts">
const pathEl = ref<SVGPathElement | null>(null)
const containerEl = ref<HTMLElement | null>(null)

defineExpose({
  pathEl,
  containerEl,
})
</script>

<template>
  <div
    ref="containerEl"
    class="pointer-events-none absolute inset-x-0 bottom-0 top-[100svh] z-10 overflow-hidden"
    aria-hidden="true"
  >
    <svg
      class="h-full w-full"
      viewBox="0 0 1440 3600"
      preserveAspectRatio="none"
      fill="none"
    >
      <path
        ref="pathEl"
        d="M 1180 40
           C 1040 240, 420 200, 260 440
           C 140 640, 980 780, 1140 1020
           C 1290 1240, 320 1360, 240 1650
           C 160 1940, 1120 2060, 1160 2380
           C 1200 2680, 340 2760, 300 3060
           C 260 3300, 520 3490, 720 3520
           C 920 3490, 1180 3260, 1120 3120"
        stroke="#fcce0c"
        stroke-width="3.2"
        stroke-linecap="round"
        stroke-opacity="0.58"
      />
    </svg>
  </div>
</template>
