<script setup lang="ts">
definePageMeta({ layout: 'home' })

useHead({
  title: 'سياسة الخصوصية | سوريسو كلينكس',
  meta: [{ name: 'description', content: 'كيف تجمع عيادة سوريسو كلينكس بياناتك وتستخدمها وتحافظ عليها.' }],
})
</script>

<template>
  <div class="min-h-[75vh] bg-paper"><div class="mx-auto w-full max-w-3xl px-5 py-14 sm:px-8 sm:py-20">
    <h1 class="text-3xl font-black text-ink sm:text-4xl">سياسة الخصوصية</h1>
    <p class="mt-3 text-sm text-ink/60">آخر تحديث: ديسمبر ٢٠٢٦</p>

    <div class="mt-10 space-y-8 text-[15px] leading-relaxed text-ink/75">
      <section>
        <h2 class="text-lg font-extrabold text-ink">١. البيانات اللي بنجمعها</h2>
        <p class="mt-2">
          لما تحجز بنجمع الاسم ورقم الموبايل، والبريد الإلكتروني لو كتبته، والخدمة والموعد اللي اخترتهم، وأي ملاحظات
          بتضيفها. بنسجّل كمان وقت إنشاء الحجز ومعلومات تقنية بسيطة بتحمي الموقع من الحجوزات المزيفة.
        </p>
      </section>

      <section>
        <h2 class="text-lg font-extrabold text-ink">٢. استخدام البيانات</h2>
        <p class="mt-2">
          بنستخدم بياناتك لتأكيد الموعد وتنفيذه، والتواصل معاك بخصوصه (واتساب أو تليفون)، وتنظيم مواعيد العيادة.
          مش بنستخدمها في أي غرض تاني من غير موافقتك.
        </p>
      </section>

      <section>
        <h2 class="text-lg font-extrabold text-ink">٣. المشاركة</h2>
        <p class="mt-2">
          بياناتك متاحة لفريق العيادة المسؤول عن موعدك بس. مش بنبيعها ولا بنشاركها مع أي طرف تالت لأغراض تسويقية.
        </p>
      </section>

      <section>
        <h2 class="text-lg font-extrabold text-ink">٤. مدة الاحتفاظ</h2>
        <p class="mt-2">
          بنحتفظ بسجل المواعيد للمدة اللي بتحتاجها العيادة للمتابعة الطبية والمحاسبة، وبعدها بيتشال أو بيتم إخفاء
          بياناته الشخصية.
        </p>
      </section>

      <section>
        <h2 class="text-lg font-extrabold text-ink">٥. الكوكيز والقياس</h2>
        <p class="mt-2">
          الموقع بيستخدم كوكيز أساسية لتشغيل الحجز، وكوكيز قياس (زي Meta Pixel) لما توافق عليها من بانر الموافقة.
          تقدر ترفضها من غير ما تأثر على إمكانية الحجز.
        </p>
      </section>

      <section>
        <h2 class="text-lg font-extrabold text-ink">٦. حقوقك</h2>
        <p class="mt-2">
          تقدر تطلب الاطلاع على بياناتك أو تصحيحها أو حذفها بالتواصل مع العيادة. هنتأكد من هويتك قبل تنفيذ الطلب
          لحماية بياناتك.
        </p>
      </section>

      <section>
        <h2 class="text-lg font-extrabold text-ink">٧. التواصل</h2>
        <p class="mt-2">
          أي سؤال عن الخصوصية تقدر تكلّم العيادة على أرقام التواصل المنشورة على الموقع. تفاصيل الحجز والإلغاء
          موجودة في
          <NuxtLink to="/terms" class="font-bold text-brand-blue underline underline-offset-2">الشروط والأحكام</NuxtLink>.
        </p>
      </section>
    </div>
  </div></div>
</template>
