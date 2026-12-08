<script setup lang="ts">
definePageMeta({ layout: 'home' })

useHead({
  title: 'الشروط والأحكام | سوريسو كلينكس',
  meta: [{ name: 'description', content: 'شروط وأحكام الحجز والمواعيد والإلغاء في عيادة سوريسو كلينكس.' }],
})
</script>

<template>
  <div class="min-h-[75vh] bg-paper"><div class="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
    <h1 class="text-3xl font-black text-ink sm:text-4xl">الشروط والأحكام</h1>
    <p class="mt-3 text-sm text-ink/60">آخر تحديث: ديسمبر ٢٠٢٦</p>

    <div class="mt-10 space-y-8 text-[15px] leading-relaxed text-ink/75">
      <section>
        <h2 class="text-lg font-extrabold text-ink">١. الحجز والمواعيد</h2>
        <p class="mt-2">
          الحجز عن طريق الموقع بيسجّل طلب موعد، وفريق العيادة بيكدّه على واتساب خلال ساعة عمل. الموعد بيتأكد نهائيًا
          بعد رد الفريق. لو مش لاقي تأكيد خلال ساعة عمل، كلّمنا على أرقام العيادة.
        </p>
      </section>

      <section>
        <h2 class="text-lg font-extrabold text-ink">٢. الحضور والتأخير</h2>
        <p class="mt-2">
          بنطلب الحضور قبل الموعد بخمس دقايق. التأخير أكتر من ١٥ دقيقة ممكن يخلي الموعد يتأجل أو يتعاد حجزه حسب
          زحمة اليوم.
        </p>
      </section>

      <section>
        <h2 class="text-lg font-extrabold text-ink">٣. الإلغاء والتعديل</h2>
        <p class="mt-2">
          تقدر تلغي أو تعدّل الموعد مجانًا قبل ٢٤ ساعة من ميعاده. الإلغاء في وقت أقل من كده بيصعّب إننا نوفّر الموعد
          لحد تاني، فبنطلب منك الاتصال بالعيادة في أقرب وقت.
        </p>
      </section>

      <section>
        <h2 class="text-lg font-extrabold text-ink">٤. الأسعار والدفع</h2>
        <p class="mt-2">
          أسعار الخدمات بتتحدد في العيادة حسب الخطة العلاجية، وأي تكلفة بتتقال قبل بدء العلاج. الحجز نفسه مجاني
          ومفيش أي دفع مطلوب على الموقع.
        </p>
      </section>

      <section>
        <h2 class="text-lg font-extrabold text-ink">٥. بياناتك</h2>
        <p class="mt-2">
          إنت مسؤول عن صحة البيانات اللي بتكتبها في الحجز (الاسم ورقم الموبايل)، عشان نقدر نوصلك ونتابع معاك.
          تفاصيل استخدام بياناتك موجودة في
          <NuxtLink to="/privacy" class="font-bold text-brand-blue underline underline-offset-2">سياسة الخصوصية</NuxtLink>.
        </p>
      </section>

      <section>
        <h2 class="text-lg font-extrabold text-ink">٦. التعديل على الشروط</h2>
        <p class="mt-2">
          ممكن نحدّث الشروط دي من وقت للتاني، والنسخة المنشورة على الموقع هي السارية دايمًا.
        </p>
      </section>
    </div>
  </div></div>
</template>
