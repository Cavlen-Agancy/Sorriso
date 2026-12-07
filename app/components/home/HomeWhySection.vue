<script setup lang="ts">
import { HeartHandshake, MessageCircle, MonitorSmartphone, Users } from 'lucide-vue-next'

const icons = [Users, MonitorSmartphone, HeartHandshake, MessageCircle]
</script>

<template>
  <section id="why" class="scroll-mt-20 bg-paper py-14 sm:py-20">
    <div class="mx-auto w-full max-w-[1200px] px-5 sm:px-8">
      <div class="grid items-end gap-6 lg:grid-cols-12">
        <div class="lg:col-span-7">
          <p class="flex items-center gap-2 text-sm font-bold text-brand-blue">
            <span class="h-1.5 w-1.5 rounded-full bg-sorriso-yellow" aria-hidden="true" />
            {{ $t('home.why.eyebrow') }}
          </p>
          <h2 class="mt-4 text-[clamp(1.7rem,3.1vw,2.6rem)] font-black leading-[1.3] text-ink">
            {{ $t('home.why.title') }}
          </h2>
        </div>
        <p class="text-[15px] leading-[1.9] text-ink/60 lg:col-span-5">
          {{ $t('home.why.subtitle') }}
        </p>
      </div>

      <div class="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        <div v-for="(icon, idx) in icons" :key="idx" class="pt-5">
          <div class="relative border-t border-line">
            <span class="absolute -top-px end-0 h-px w-16 bg-sorriso-yellow" aria-hidden="true" />
          </div>
          <span class="mt-6 flex h-11 w-11 items-center justify-center rounded-full bg-brand-blue/10 text-brand-blue">
            <component :is="icon" class="h-5 w-5" aria-hidden="true" />
          </span>
          <h3 class="mt-4 text-lg font-extrabold text-ink">
            {{ $t(`home.why.items.${idx}.title`) }}
          </h3>
          <p class="mt-2 text-[14px] leading-[1.9] text-ink/60">
            {{ $t(`home.why.items.${idx}.desc`) }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
