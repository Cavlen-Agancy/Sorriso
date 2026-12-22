/**
 * Dashboard language. The choice lives on the user record (PATCH /auth/me), so it
 * follows a staff member between browsers instead of sitting in localStorage.
 * Default is Arabic, the clinic's language.
 */
export type AdminLocale = 'ar' | 'en'

const MESSAGES = {
  ar: {
    admin: 'الإدارة',
    brand: 'سوريسو',
    signOut: 'تسجيل الخروج',
    viewSite: 'عرض الموقع',
    menu: 'القائمة',
    notifications: 'الإشعارات',
    markAllRead: 'تحديد الكل كمقروء',
    nothingYet: 'لا يوجد جديد',
    mainMenu: 'القائمة الرئيسية',
    clinicGroup: 'العيادة',
    systemGroup: 'النظام',
    navOverview: 'نظرة عامة',
    navAppointments: 'المواعيد',
    navCalendar: 'التقويم',
    navPatients: 'المرضى',
    navServices: 'الخدمات',
    navHours: 'ساعات العمل',
    navStaff: 'الفريق والصلاحيات',
    navMarketing: 'التسويق',
    navAudit: 'سجل النشاط',
    overviewTitle: 'نظرة عامة',
    overviewSub: 'حالة العيادة اليوم',
    last14: 'آخر ١٤ يومًا',
    refresh: 'تحديث',
    loading: 'جارٍ تحميل اللوحة…',
    retry: 'إعادة المحاولة',
    statToday: 'مواعيد اليوم',
    statTodaySub: 'المحجوزة في يوم العيادة',
    statPending: 'طلبات جديدة معلّقة',
    statPendingSub: 'بانتظار قرار',
    statConfirmed: 'مؤكدة',
    statConfirmedSub: 'على كل التواريخ',
    statCancelled: 'ملغاة',
    statCancelledSub: 'على كل التواريخ',
    linkOpenDay: 'افتح اليوم',
    linkReview: 'راجع الطلبات',
    linkViewConfirmed: 'عرض المؤكدة',
    linkViewCancelled: 'عرض الملغاة',
    snapshot: 'ملخص العيادة',
    snapshotServices: 'خدمات مفعّلة',
    snapshotServicesHint: 'منشورة على صفحة الحجز',
    snapshotPatients: 'ملفات المرضى',
    snapshotPatientsHint: 'كل من حجز من قبل',
    snapshotUpcoming: 'الأيام السبعة القادمة',
    snapshotUpcomingHint: 'معلّقة ومؤكدة',
    snapshotCompleted: 'مكتملة إجمالًا',
    snapshotCompletedHint: 'مواعيد منتهية',
    patients: 'المرضى',
    chartTitle: 'المواعيد يوميًا',
    chartSub: 'حجز خلال آخر ١٤ يومًا',
    chartPeak: 'أعلى يوم',
    recent: 'أحدث المواعيد',
    allAppointments: 'كل المواعيد',
    recentEmpty: 'لا مواعيد بعد. ستظهر طلبات الحجز الجديدة هنا.',
    colPatient: 'المريض',
    colService: 'الخدمة',
    colWhen: 'الموعد',
    colReference: 'المرجع',
    colStatus: 'الحالة',
    statusPending: 'معلّق',
    statusConfirmed: 'مؤكد',
    statusCompleted: 'مكتمل',
    statusCancelled: 'ملغى',
    statusRejected: 'مرفوض',
    statusNoShow: 'لم يحضر',
    loginTitle: 'دخول الفريق',
    loginSub: 'إدارة مواعيد عيادة سوريسو للأسنان.',
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    signIn: 'تسجيل الدخول',
    signingIn: 'جارٍ الدخول…',
    badCredentials: 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
    tooMany: 'محاولات كثيرة. حاول لاحقًا.',
    backToSite: 'العودة إلى الموقع',
  },
  en: {
    admin: 'Admin',
    brand: 'Sorriso',
    signOut: 'Sign out',
    viewSite: 'View site',
    menu: 'Menu',
    notifications: 'Notifications',
    markAllRead: 'Mark all read',
    nothingYet: 'Nothing yet',
    mainMenu: 'Main menu',
    clinicGroup: 'Clinic',
    systemGroup: 'System',
    navOverview: 'Overview',
    navAppointments: 'Appointments',
    navCalendar: 'Calendar',
    navPatients: 'Patients',
    navServices: 'Services',
    navHours: 'Working hours',
    navStaff: 'Staff & roles',
    navMarketing: 'Marketing',
    navAudit: 'Audit log',
    overviewTitle: 'Overview',
    overviewSub: 'Where the clinic stands today',
    last14: 'Last 14 days',
    refresh: 'Refresh',
    loading: 'Loading the dashboard…',
    retry: 'Retry',
    statToday: "Today's appointments",
    statTodaySub: 'Booked for the clinic day',
    statPending: 'New pending requests',
    statPendingSub: 'Waiting for a decision',
    statConfirmed: 'Confirmed',
    statConfirmedSub: 'Across all dates',
    statCancelled: 'Cancelled',
    statCancelledSub: 'Across all dates',
    linkOpenDay: 'Open the day',
    linkReview: 'Review requests',
    linkViewConfirmed: 'View confirmed',
    linkViewCancelled: 'View cancelled',
    snapshot: 'Clinic snapshot',
    snapshotServices: 'Active services',
    snapshotServicesHint: 'Published on the booking page',
    snapshotPatients: 'Patients on file',
    snapshotPatientsHint: 'Everyone who has booked',
    snapshotUpcoming: 'Next 7 days',
    snapshotUpcomingHint: 'Pending and confirmed',
    snapshotCompleted: 'Completed all time',
    snapshotCompletedHint: 'Finished appointments',
    patients: 'Patients',
    chartTitle: 'Appointments per day',
    chartSub: 'booked in the last 14 days',
    chartPeak: 'Peak',
    recent: 'Recent appointments',
    allAppointments: 'All appointments',
    recentEmpty: 'No appointments yet. New booking requests will appear here.',
    colPatient: 'Patient',
    colService: 'Service',
    colWhen: 'When',
    colReference: 'Reference',
    colStatus: 'Status',
    statusPending: 'Pending',
    statusConfirmed: 'Confirmed',
    statusCompleted: 'Completed',
    statusCancelled: 'Cancelled',
    statusRejected: 'Rejected',
    statusNoShow: 'No show',
    loginTitle: 'Staff sign in',
    loginSub: 'Manage appointments for Sorriso Dental Clinics.',
    email: 'Email',
    password: 'Password',
    signIn: 'Sign in',
    signingIn: 'Signing in…',
    badCredentials: 'Email or password is incorrect',
    tooMany: 'Too many attempts. Try again later.',
    backToSite: 'Back to the website',
  },
} as const

type Key = keyof typeof MESSAGES.en

export function useAdminI18n() {
  const { user } = useAdminAuth()
  const locale = useState<AdminLocale>('admin-locale', () => (user.value?.locale as AdminLocale) ?? 'ar')

  // Keep the state in step with the user record once /auth/me resolves.
  watch(
    () => user.value?.locale,
    (value) => {
      if (value === 'ar' || value === 'en') locale.value = value
    },
  )

  const dir = computed(() => (locale.value === 'ar' ? 'rtl' : 'ltr'))

  function t(key: Key): string {
    return MESSAGES[locale.value][key] ?? MESSAGES.en[key] ?? key
  }

  async function setLocale(next: AdminLocale) {
    locale.value = next
    if (import.meta.client) {
      document.documentElement.setAttribute('lang', next)
      document.documentElement.setAttribute('dir', next === 'ar' ? 'rtl' : 'ltr')
    }
    const api = useApi()
    try {
      await api.patch('/auth/me', { locale: next })
    } catch {
      // The choice still applies in this session; it just was not saved.
    }
  }

  const numberFormat = computed(() => new Intl.NumberFormat(locale.value === 'ar' ? 'ar-EG' : 'en-GB'))

  function formatDate(iso: string, withTime = true): string {
    return new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-EG' : 'en-GB', {
      dateStyle: 'medium',
      ...(withTime ? { timeStyle: 'short' } : {}),
      timeZone: 'Africa/Cairo',
    }).format(new Date(iso))
  }

  /** Service names are bilingual in the database; show the one that matches the UI. */
  function serviceName(service: { nameAr?: string; nameEn?: string } | null | undefined): string {
    if (!service) return ''
    return locale.value === 'ar' ? service.nameAr || service.nameEn || '' : service.nameEn || service.nameAr || ''
  }

  return { locale, dir, t, setLocale, formatDate, serviceName, numberFormat }
}
