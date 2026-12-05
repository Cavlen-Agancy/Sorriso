<script setup lang="ts">
import {
  Calendar,
  Clock,
  MapPin,
  Phone,
  Mail,
  Menu,
  ArrowRight,
  Check,
  ChevronRight,
  Users,
  Sparkles,
} from 'lucide-vue-next'
import { Activity } from 'lucide-vue-next'
import IconInstagram from '~/components/icons/IconInstagram.vue'
import IconFacebook from '~/components/icons/IconFacebook.vue'
import IconTikTok from '~/components/icons/IconTikTok.vue'
import IconWhatsApp from '~/components/icons/IconWhatsApp.vue'

// AUDIT P3-03: the design-system demo is a development tool only. In a
// production build this page resolves as 404 instead of shipping publicly.
if (!import.meta.dev) {
  throw createError({ statusCode: 404, statusMessage: 'Not Found', fatal: true })
}

useHead({
  title: 'Styleguide · Sorriso Design System',
  meta: [
    { name: 'robots', content: 'noindex, nofollow' },
  ],
})

const colorMode = useColorMode()
function toggleMode() {
  colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
}
</script>

<template>
  <div class="min-h-screen bg-bg text-text py-12 px-4 sm:px-8">
    <Container size="lg">
      <!-- Header bar -->
      <div class="flex items-center justify-between pb-8 border-b border-border">
        <div>
          <div class="text-[11px] font-medium tracking-[0.16em] uppercase text-muted">
            Internal Dev Environment
          </div>
          <h1 class="font-display text-3xl sm:text-4xl font-medium tracking-tight mt-1">
            Sorriso Design System Styleguide
          </h1>
        </div>
        <button
          type="button"
          class="h-11 px-4 text-xs tracking-wider uppercase font-medium rounded-[2px] border border-border hover:bg-black/5 dark:hover:bg-white/10 transition-colors"
          @click="toggleMode"
        >
          Mode: {{ colorMode.value }}
        </button>
      </div>

      <!-- Section: Brand Tokens -->
      <section class="py-12 border-b border-border">
        <h2 class="font-display text-2xl font-medium mb-6">1. Sorriso Brand Palette Tokens</h2>
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <div class="p-5 rounded-md bg-[#246C95] text-white shadow-xs">
            <div class="text-xs uppercase tracking-wider text-blue-100">Sorriso Blue</div>
            <div class="font-mono text-sm mt-1 font-bold">#246C95</div>
            <div class="text-[11px] text-blue-100 mt-2">Primary / Trust</div>
          </div>
          <div class="p-5 rounded-md bg-[#FCCE0C] text-[#0F2330] shadow-xs">
            <div class="text-xs uppercase tracking-wider text-[#0F2330]/70 font-semibold">Sorriso Yellow</div>
            <div class="font-mono text-sm mt-1 font-bold">#FCCE0C</div>
            <div class="text-[11px] text-[#0F2330]/80 mt-2">Booking CTA / Accent</div>
          </div>
          <div class="p-5 rounded-md bg-[#123A52] text-white shadow-xs">
            <div class="text-xs uppercase tracking-wider text-blue-100">Deep Navy</div>
            <div class="font-mono text-sm mt-1 font-bold">#123A52</div>
            <div class="text-[11px] text-blue-100 mt-2">Footer & Closing Band</div>
          </div>
          <div class="p-5 rounded-md bg-[#FFFCF5] text-[#0F2330] border border-line shadow-xs">
            <div class="text-xs uppercase tracking-wider text-muted">Warm Paper</div>
            <div class="font-mono text-sm mt-1 font-bold">#FFFCF5</div>
            <div class="text-[11px] text-muted mt-2">Base Light Background</div>
          </div>
          <div class="p-5 rounded-md bg-[#F6F0E3] text-[#0F2330] border border-line shadow-xs">
            <div class="text-xs uppercase tracking-wider text-muted">Sand</div>
            <div class="font-mono text-sm mt-1 font-bold">#F6F0E3</div>
            <div class="text-[11px] text-muted mt-2">Section Surface Alt</div>
          </div>
          <div class="p-5 rounded-md bg-[#E6DFCF] text-[#0F2330] border border-[#d6cfbf] shadow-xs">
            <div class="text-xs uppercase tracking-wider text-muted">Line</div>
            <div class="font-mono text-sm mt-1 font-bold">#E6DFCF</div>
            <div class="text-[11px] text-muted mt-2">Hairline Borders</div>
          </div>
        </div>

        <h3 class="font-display text-xl font-medium mt-8 mb-4">Status Tokens (Admin Badges)</h3>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div class="p-3 rounded-md bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40 text-emerald-800 dark:text-emerald-300 text-xs font-semibold">
            Success: Emerald
          </div>
          <div class="p-3 rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/40 text-amber-800 dark:text-amber-300 text-xs font-semibold">
            Warning: Amber
          </div>
          <div class="p-3 rounded-md bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/40 text-rose-800 dark:text-rose-300 text-xs font-semibold">
            Danger: Rose
          </div>
          <div class="p-3 rounded-md bg-neutral-100 dark:bg-neutral-800 border border-border text-neutral-800 dark:text-neutral-200 text-xs font-semibold">
            Neutral: Gray
          </div>
        </div>
      </section>

      <!-- Section: Typography -->
      <section class="py-12 border-b border-border">
        <h2 class="font-display text-2xl font-medium mb-6">2. Typography Scale</h2>
        <div class="space-y-6">
          <div>
            <div class="text-[11px] font-medium tracking-[0.16em] uppercase text-muted mb-1">
              Fluid Display H1 · Cormorant Garamond
            </div>
            <h1 class="headline-h1 font-heading text-4xl sm:text-5xl font-bold">
              Sorriso Dental Clinics · <span class="italic font-normal text-primary">Your smile</span>
            </h1>
          </div>
          <div>
            <div class="text-[11px] font-medium tracking-[0.16em] uppercase text-muted mb-1">
              Display H2 with Accent Word
            </div>
            <SectionHeading
              eyebrow="OUR SERVICES"
              title="Our"
              accent-word="Services"
              text="Modern dentistry and aesthetic dental treatments."
            />
          </div>
          <div>
            <div class="text-[11px] font-medium tracking-[0.16em] uppercase text-muted mb-1">
              Small Tracked Uppercase Label · Inter (11px, 0.16em tracking)
            </div>
            <p class="subline-label text-brand-yellow">SORRISO DENTAL CLINICS</p>
          </div>
          <div>
            <div class="text-[11px] font-medium tracking-[0.16em] uppercase text-muted mb-1">
              Body Copy · Inter 400-500
            </div>
            <p class="text-base text-muted max-w-xl leading-relaxed">
              Sorriso Dental Clinics. We provide individual consultation, preventive care and aesthetic dentistry.
            </p>
          </div>
        </div>
      </section>

      <!-- Section: Buttons -->
      <section class="py-12 border-b border-border">
        <h2 class="font-display text-2xl font-medium mb-6">3. Button Variants (Calm Curves & Pills)</h2>
        <div class="flex flex-wrap items-center gap-4 p-6 bg-paper dark:bg-surface rounded-md border border-line">
          <Button variant="cta" size="md">Booking CTA Button</Button>
          <Button variant="solid" size="md">Solid Primary</Button>
          <Button variant="outline" size="md">Outline Button</Button>
          <Button variant="ghost" size="md">Ghost Button</Button>
        </div>
        <div class="mt-4 flex flex-wrap items-center gap-4 p-6 bg-navy text-white rounded-md border border-white/10">
          <span class="text-xs uppercase tracking-wider text-brand-yellow mr-2">Dark Navy Band:</span>
          <Button variant="cta" size="md">Booking CTA</Button>
          <Button variant="outline" size="md" class="text-white border-white/30 hover:bg-white/10">Outline On-Dark</Button>
          <Button variant="ghost" size="md" class="text-white hover:bg-white/10">Ghost On-Dark</Button>
        </div>
        <div class="mt-4 flex items-center gap-3">
          <Button variant="cta" size="sm">Small (36px)</Button>
          <Button variant="cta" size="md">Medium (44px)</Button>
          <Button variant="cta" size="lg">Large (52px)</Button>
        </div>
      </section>

      <!-- Section: Icons -->
      <section class="py-12 border-b border-border">
        <h2 class="font-display text-2xl font-medium mb-6">4. Icon Set (1.5 Stroke, 24px Grid)</h2>
        
        <h3 class="text-xs uppercase tracking-wider text-muted mb-3">Service Section Line Icons (Custom)</h3>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div class="p-6 rounded-[2px] border border-border flex flex-col items-center gap-3 text-center">
            <Activity class="h-11 w-8 text-text" />
            <span class="text-xs font-medium uppercase tracking-wider">Section 1</span>
          </div>
          <div class="p-6 rounded-[2px] border border-border flex flex-col items-center gap-3 text-center">
            <Activity class="h-11 w-8 text-text" />
            <span class="text-xs font-medium uppercase tracking-wider">Section 2</span>
          </div>
          <div class="p-6 rounded-[2px] border border-border flex flex-col items-center gap-3 text-center">
            <Activity class="h-11 w-8 text-text" />
            <span class="text-xs font-medium uppercase tracking-wider">Section 3</span>
          </div>
          <div class="p-6 rounded-[2px] border border-border flex flex-col items-center gap-3 text-center">
            <Activity class="h-11 w-8 text-text" />
            <span class="text-xs font-medium uppercase tracking-wider">Section 4</span>
          </div>
        </div>

        <h3 class="text-xs uppercase tracking-wider text-muted mt-8 mb-3">Social Line Icons (Custom)</h3>
        <div class="flex items-center gap-4">
          <div class="p-3 border border-border rounded-[2px]"><IconInstagram class="h-6 w-6" /></div>
          <div class="p-3 border border-border rounded-[2px]"><IconFacebook class="h-6 w-6" /></div>
          <div class="p-3 border border-border rounded-[2px]"><IconTikTok class="h-6 w-6" /></div>
          <div class="p-3 border border-border rounded-[2px]"><IconWhatsApp class="h-6 w-6" /></div>
        </div>

        <h3 class="text-xs uppercase tracking-wider text-muted mt-8 mb-3">Utility Icons (lucide-vue-next, 1.5 Stroke)</h3>
        <div class="flex flex-wrap items-center gap-4 text-muted">
          <Calendar class="h-6 w-6" :stroke-width="1.5" aria-hidden="true" />
          <Clock class="h-6 w-6" :stroke-width="1.5" aria-hidden="true" />
          <MapPin class="h-6 w-6" :stroke-width="1.5" aria-hidden="true" />
          <Phone class="h-6 w-6" :stroke-width="1.5" aria-hidden="true" />
          <Mail class="h-6 w-6" :stroke-width="1.5" aria-hidden="true" />
          <Menu class="h-6 w-6" :stroke-width="1.5" aria-hidden="true" />
          <ArrowRight class="h-6 w-6" :stroke-width="1.5" aria-hidden="true" />
          <Check class="h-6 w-6" :stroke-width="1.5" aria-hidden="true" />
          <ChevronRight class="h-6 w-6" :stroke-width="1.5" aria-hidden="true" />
          <Users class="h-6 w-6" :stroke-width="1.5" aria-hidden="true" />
          <Sparkles class="h-6 w-6" :stroke-width="1.5" aria-hidden="true" />
        </div>
      </section>

      <!-- Section: Cards -->
      <section class="py-12">
        <h2 class="font-display text-2xl font-medium mb-6">5. Card Components</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card variant="default" :hover="true">
            <div class="subline-label">Default Card</div>
            <h3 class="font-display text-xl font-medium mt-2">Placeholder Card</h3>
            <p class="text-xs text-muted mt-1">Replace with real clinic service copy before launch.</p>
          </Card>
          <Card variant="surface" :hover="true">
            <div class="subline-label">Surface Card</div>
            <h3 class="font-display text-xl font-medium mt-2">Placeholder Card</h3>
            <p class="text-xs text-muted mt-1">Replace with real clinic service copy before launch.</p>
          </Card>
          <Card variant="dark" :hover="true">
            <div class="text-[11px] font-medium tracking-[0.16em] uppercase text-[#808080]">Dark Card</div>
            <h3 class="font-display text-xl font-medium mt-2 text-white">Placeholder Card</h3>
            <p class="text-xs text-[#A6A6A6] mt-1">Replace with real clinic service copy before launch.</p>
          </Card>
        </div>
      </section>
    </Container>
  </div>
</template>
