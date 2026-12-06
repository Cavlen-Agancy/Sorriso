<script setup lang="ts">
const props = defineProps<{
  error: {
    statusCode?: number
    statusMessage?: string
    message?: string
  } | null
}>()

const statusCode = computed(() => props.error?.statusCode || 500)
const isNotFound = computed(() => statusCode.value === 404)
</script>

<template>
  <div
    dir="rtl"
    style="min-height:100dvh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:32px 20px;background:#f7f3ea;color:#12303f;font-family:system-ui,'Segoe UI',Tahoma,sans-serif;text-align:center"
  >
    <a href="/" style="display:flex;align-items:center;gap:10px;text-decoration:none;color:#12303f">
      <span style="display:inline-flex;width:44px;height:44px;border-radius:999px;background:#ffd60a;align-items:center;justify-content:center;font-weight:800;font-size:18px">S</span>
      <span style="font-weight:800;letter-spacing:2px;font-size:18px">SORRISO</span>
    </a>

    <div style="font-size:64px;font-weight:800;line-height:1;color:#12303f">{{ statusCode }}</div>

    <h1 style="margin:0;font-size:26px;font-weight:800">
      {{ isNotFound ? 'الصفحة غير موجودة' : 'حصلت مشكلة مؤقتة' }}
    </h1>

    <p style="margin:0;max-width:34rem;font-size:15px;line-height:1.8;color:#4a5f6b">
      {{ isNotFound
        ? 'الرابط اللي فتحته مش موجود أو اتغيّر. تقدر ترجع للرئيسية أو تحجز موعدك على طول.'
        : 'حصل خطأ غير متوقع. جرّب تاني، أو ارجع للرئيسية واحجز موعدك من هناك.' }}
    </p>

    <div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin-top:6px">
      <a
        href="/"
        style="display:inline-flex;min-height:48px;align-items:center;justify-content:center;padding:0 28px;border-radius:999px;background:#12303f;color:#fff;font-weight:700;font-size:15px;text-decoration:none"
      >العودة للرئيسية</a>
      <a
        href="/#care"
        style="display:inline-flex;min-height:48px;align-items:center;justify-content:center;padding:0 28px;border-radius:999px;background:#ffd60a;color:#12303f;font-weight:700;font-size:15px;text-decoration:none"
      >احجز موعدك</a>
    </div>

    <p style="margin:14px 0 0;font-size:13px;color:#7b8b94" dir="ltr">
      Page not found · Sorriso Clinics
    </p>
  </div>
</template>
