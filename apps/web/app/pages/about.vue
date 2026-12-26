<script setup lang="ts">
definePageMeta({ layout: 'home' })
const { t, locale } = useI18n()
const localePath = useLocalePath()

const CONTENT = {
  ar: {
    title: 'عيادات سوريسو لطب الأسنان',
    intro:
      'نخبة من الاستشاريين والأخصائيين في مختلف مجالات طب الأسنان، في مكان واحد بالشيخ زايد. نجمع بين أحدث التقنيات والاهتمام براحتك، لتكون زيارتك مريحة قدر الإمكان.',
    blocks: [
      { head: 'رؤيتنا', body: 'أن نكون من أفضل مراكز علاج الأسنان في مستوى الرعاية والخدمة التي نقدمها لمرضانا.' },
      { head: 'هدفنا', body: 'أن نقدم رعاية تتسم بالمهنية، ونعمل باستمرار على تخطي توقعات مرضانا.' },
    ],
    valuesHead: 'قيمنا',
    values: [
      { label: 'الجودة:', text: 'نلتزم بأعلى معايير الجودة، ونقيّم نتائجنا ونحسّنها باستمرار.' },
      { label: 'الابتكار:', text: 'نرحب بالأفكار الجديدة ونبحث عن أفضل الطرق وأكثرها كفاءة.' },
      { label: 'العمل الجماعي:', text: 'نتعاون ونتبادل المعرفة لصالح المريض.' },
      { label: 'الخدمة:', text: 'نسعى إلى تجاوز توقعاتك في الراحة وسهولة التعامل.' },
      { label: 'النزاهة:', text: 'نلتزم بالصدق والسرية والاحترام والشفافية.' },
      { label: 'التراحم:', text: 'نوفر لك بيئة داعمة في كل خطوة.' },
    ],
    whyHead: 'لماذا سوريسو؟',
    why: [
      'أطباء متخصصون لكل نوع من العلاج، منها التقويم وعلاج مفصل الفك وجراحة الوجه والفكين.',
      'أكثر من 5 أنواع من زراعات الأسنان تناسب الاحتياجات والميزانيات المختلفة.',
      'أجهزة أشعة داخل العيادة، منها البانوراما، فلا تحتاج إلى مركز أشعة خارجي.',
      'بروتوكولات لمكافحة العدوى وفق معايير الجمعية الأمريكية لطب الأسنان ومنظمة الصحة العالمية.',
    ],
    cta: 'احجز موعدك',
  },
  en: {
    title: 'Sorriso Dental Clinics',
    intro:
      'Consultants and specialists across the main fields of dentistry, in one place in Sheikh Zayed. We combine the latest technology with care for your comfort, so your visit is as easy as possible.',
    blocks: [
      { head: 'Our vision', body: 'To be among the best dental centers in the care and service we give our patients.' },
      { head: 'Our goal', body: 'To provide professional care and keep working to exceed our patients’ expectations.' },
    ],
    valuesHead: 'Our values',
    values: [
      { label: 'Quality:', text: 'We hold to the highest standards, and we review and improve our results continuously.' },
      { label: 'Innovation:', text: 'We welcome new ideas and look for the best and most efficient methods.' },
      { label: 'Teamwork:', text: 'We work together and share knowledge for the good of the patient.' },
      { label: 'Service:', text: 'We aim to exceed your expectations for comfort and convenience.' },
      { label: 'Integrity:', text: 'We are committed to honesty, confidentiality, respect and transparency.' },
      { label: 'Compassion:', text: 'We give you a supportive environment at every step.' },
    ],
    whyHead: 'Why Sorriso?',
    why: [
      'Dentists who specialize in each type of treatment, including orthodontics, jaw joint (TMJ) treatment and oral and maxillofacial surgery.',
      'More than 5 types of dental implants to suit different needs and budgets.',
      'X-ray equipment in the clinic, including panoramic X-ray, so you do not need an outside imaging center.',
      'Infection control protocols that follow American Dental Association and World Health Organization standards.',
    ],
    cta: 'Book an appointment',
  },
}

const copy = computed(() => CONTENT[locale.value === 'ar' ? 'ar' : 'en'])
useSeoMeta({ title: () => copy.value.title, description: () => copy.value.intro ,
  ogTitle: () => copy.value.title,
  ogDescription: () => copy.value.intro,
  ogImage: () => `${useRuntimeConfig().public.siteUrl}/og-cover.jpg`,
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <div>
    <S2PageHero
      :kicker="t('s2.about_kicker')"
      :title="copy.title"
      :lead="copy.intro"
      media="/images/reception-1.webp"
    />
    <section class="section section--tight">
      <div class="shell about-copy">
        <div v-for="block in copy.blocks" :key="block.head" class="about-block">
          <h2 class="about-head">{{ block.head }}</h2>
          <p class="about-body">{{ block.body }}</p>
        </div>

        <div class="about-block">
          <h2 class="about-head">{{ copy.valuesHead }}</h2>
          <ul class="about-list">
            <li v-for="value in copy.values" :key="value.label"><b>{{ value.label }}</b> {{ value.text }}</li>
          </ul>
        </div>

        <div class="about-block">
          <h2 class="about-head">{{ copy.whyHead }}</h2>
          <ul class="about-list">
            <li v-for="line in copy.why" :key="line">{{ line }}</li>
          </ul>
        </div>

        <p class="about-cta">
          <NuxtLink class="btn btn-primary" :to="localePath('/booking')">{{ copy.cta }}</NuxtLink>
        </p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.about-copy { max-width: 780px; }
.about-block { margin-bottom: 28px; }
.about-head { font-size: 20px; font-weight: 700; margin-bottom: 8px; color: var(--s2-ink, #0F2330); }
.about-body { font-size: 15px; line-height: 1.8; color: var(--s2-body, #43555F); }
.about-list { margin: 0; padding-inline-start: 20px; }
.about-list li { font-size: 15px; line-height: 1.9; color: var(--s2-body, #43555F); }
.about-cta { margin-top: 32px; }
</style>
