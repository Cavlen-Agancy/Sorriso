<script setup lang="ts">
definePageMeta({ layout: 'home' })
const { t, locale } = useI18n()
const localePath = useLocalePath()

const CONTENT = {
  ar: {
    title: 'سياسة الخصوصية',
    updatedLabel: 'آخر تحديث: [تاريخ النشر]',
    intro: 'تحترم عيادات سوريسو لطب الأسنان خصوصيتك. توضح هذه الصفحة البيانات التي نجمعها عبر الموقع وكيف نستخدمها.',
    sections: [
      {
        head: 'البيانات التي نجمعها',
        items: [
          'الاسم ورقم الموبايل، والبريد الإلكتروني إن أضفته.',
          'الخدمة المطلوبة وموعد الحجز.',
          'أي ملاحظات تكتبها، وقد تتضمن معلومات صحية. اكتب فقط ما يلزم لموعدك.',
        ],
      },
      {
        head: 'كيف نستخدمها',
        items: [
          'تسجيل طلب الحجز والتواصل معك لتأكيده أو تعديله.',
          'تجهيز زيارتك والرد على استفساراتك.',
          'إرسال الرسائل والعروض إذا وافقت على ذلك فقط، ويمكنك إيقافها في أي وقت.',
        ],
      },
      {
        head: 'من يطلع عليها',
        body: 'فريق العيادة المختص، ومقدمو الخدمات التقنية اللازمون لتشغيل الموقع. لا نبيع بياناتك ولا نشاركها مع جهات إعلانية. وقد نفصح عنها إذا ألزمنا القانون بذلك.',
      },
      {
        head: 'ملفات تعريف الارتباط',
        body: 'نستخدم ملفات أساسية لتشغيل الموقع، ولا نستخدم ملفات التحليلات والإعلانات إلا بموافقتك.',
      },
      {
        head: 'خدمات خارجية',
        body: 'عند فتح خرائط جوجل أو واتساب أو صفحاتنا على مواقع التواصل، تُطبَّق سياسة الخصوصية الخاصة بكل منها.',
      },
      {
        head: 'حفظ البيانات',
        body: 'نحتفظ ببياناتك للمدة اللازمة لتقديم الخدمة أو التي يتطلبها القانون، ونتخذ إجراءات مناسبة لحمايتها.',
      },
      {
        head: 'حقوقك',
        body: 'يمكنك طلب الاطلاع على بياناتك أو تصحيحها أو حذفها، أو سحب موافقتك، وفقًا للقانون.',
      },
      {
        head: 'بيانات الأطفال',
        body: 'يجب أن يحجز ولي الأمر للأطفال دون 18 عامًا.',
      },
      {
        head: 'للتواصل',
        items: ['هاتف وواتساب: 01002263800', 'ذا جيت بلازا مول، مبنى B1، الدور الثاني، وحدة 13، الشيخ زايد، الجيزة'],
      },
    ],
  },
  en: {
    title: 'Privacy Policy',
    updatedLabel: 'Last updated: [publish date]',
    intro: 'Sorriso Dental Clinics respects your privacy. This page explains what data we collect through the website and how we use it.',
    sections: [
      {
        head: 'Data we collect',
        items: [
          'Your name and mobile number, and your email if you add it.',
          'The service you need and your appointment time.',
          'Any notes you write, which may include health information. Please write only what we need for your visit.',
        ],
      },
      {
        head: 'How we use it',
        items: [
          'To record your booking request and contact you to confirm or change it.',
          'To prepare for your visit and answer your questions.',
          'To send messages and offers only if you agree. You can stop them at any time.',
        ],
      },
      {
        head: 'Who can see it',
        body: 'The relevant clinic staff, and the technical providers needed to run the website. We do not sell your data or share it with advertisers. We may disclose it if the law requires us to.',
      },
      {
        head: 'Cookies',
        body: 'We use essential cookies to run the website. We use analytics and advertising cookies only with your consent.',
      },
      {
        head: 'External services',
        body: 'When you open Google Maps, WhatsApp or our social media pages, their own privacy policies apply.',
      },
      {
        head: 'Keeping your data',
        body: 'We keep your data for as long as needed to provide the service or as the law requires, and we take suitable measures to protect it.',
      },
      {
        head: 'Your rights',
        body: 'You can ask to see, correct or delete your data, or withdraw your consent, in accordance with the law.',
      },
      {
        head: "Children's data",
        body: 'A parent or guardian must book for children under 18.',
      },
      {
        head: 'Contact',
        items: ['Phone and WhatsApp: 01002263800', 'The Gate Plaza Mall, Building B1, 2nd floor, Unit 13, Sheikh Zayed, Giza'],
      },
    ],
  },
}

const copy = computed(() => CONTENT[locale.value === 'ar' ? 'ar' : 'en'])
useSeoMeta({ title: () => copy.value.title ,
  ogTitle: () => copy.value.title,
  ogDescription: () => copy.value.intro,
  ogImage: () => `${useRuntimeConfig().public.siteUrl}/og-cover.jpg`,
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <div>
    <S2PageHero
      :kicker="t('s2.footer_pages')"
      :title="copy.title"
      :lead="copy.intro"
      media="/images/reception-3.webp"
    />
    <section class="section section--tight">
      <div class="shell legal">
        <div v-for="block in copy.sections" :key="block.head" class="legal-block">
          <h2 class="legal-head">{{ block.head }}</h2>
          <p v-if="block.body" class="legal-body">{{ block.body }}</p>
          <ul v-if="block.items" class="legal-list">
            <li v-for="item in block.items" :key="item">{{ item }}</li>
          </ul>
        </div>
        <p class="legal-updated">{{ copy.updatedLabel }}</p>
        <p class="legal-back">
          <NuxtLink :to="localePath('/')" class="legal-link">{{ t('s2.navHome') }}</NuxtLink>
        </p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.legal { max-width: 760px; }
.legal-block { margin-bottom: 28px; }
.legal-head { font-size: 20px; font-weight: 700; margin-bottom: 8px; color: var(--s2-ink, #0F2330); }
.legal-body { font-size: 15px; line-height: 1.8; color: var(--s2-body, #43555F); }
.legal-list { margin: 0; padding-inline-start: 20px; }
.legal-list li { font-size: 15px; line-height: 1.8; color: var(--s2-body, #43555F); }
.legal-updated { margin-top: 32px; font-size: 13px; color: var(--s2-muted, #6B7C87); }
.legal-back { margin-top: 8px; }
.legal-link { font-size: 14px; font-weight: 600; color: var(--s2-accent, #123A52); text-decoration: underline; }
</style>
