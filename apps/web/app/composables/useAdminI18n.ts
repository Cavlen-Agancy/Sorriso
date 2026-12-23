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
    calTitle: 'التقويم',
    calToday: 'اليوم',
    calWeek: 'أسبوع',
    calMonth: 'شهر',
    calDay: 'يوم',
    calNew: 'موعد جديد',
    calClosed: 'مغلق',
    calMore: 'المزيد',
    calHint: 'اضغط على أي وقت فارغ لفتح نموذج الحجز بذلك الوقت.',
    calEmpty: 'لا مواعيد في هذه الفترة.',
    calCreate: 'إضافة الموعد',
    calCreating: 'جارٍ الحفظ…',
    calCreated: 'تم إنشاء الموعد',
    calService: 'الخدمة',
    calName: 'اسم المريض',
    calPhone: 'الهاتف',
    calEmail: 'البريد (اختياري)',
    calLegend: 'الحالة',
    calOpen: 'أوقات العمل',
    apTitle: 'المواعيد',
    apTotalWord: 'إجمالي',
    apSearch: 'بحث',
    apSearchHint: 'الاسم أو الهاتف أو المرجع',
    apStatus: 'الحالة',
    apService: 'الخدمة',
    apFrom: 'من',
    apTo: 'إلى',
    apAny: 'الكل',
    apAnyDate: 'أي تاريخ',
    roleOwner: 'المالك',
    roleAdmin: 'مدير',
    roleManager: 'مشرف',
    roleReceptionist: 'استقبال',
    errValidation: 'بعض البيانات ناقصة أو غير صحيحة.',
    errUnauthorized: 'انتهت الجلسة. سجّل الدخول من جديد.',
    errForbidden: 'لا تملك صلاحية لهذا الإجراء.',
    errNotFound: 'العنصر المطلوب غير موجود.',
    errConflict: 'حصل تعارض مع بيانات أخرى. راجع الحالة وحاول من جديد.',
    errRateLimited: 'محاولات كثيرة في وقت قصير. انتظر قليلًا.',
    errGeneric: 'حصل خطأ غير متوقع. حاول من جديد.',
    stDeleteUserAsk: 'حذف المستخدم',
    stDeleteUserNote: 'جلسته هتنتهي فورًا.',
    stDeleteRoleAsk: 'حذف الدور',
    mkIntro: 'البيكسلات ما بتتحمّلش غير بعد ما الزائر يوافق على كوكيز التسويق. اسم المريض ورقم تليفونه وتفاصيل الموعد ما بتتبعتش للمنصات دي أبدًا.',
    mkStatusConnected: 'متصل',
    mkStatusConnectedNote: 'السكريبت اتحمّل واتبعث حدث اختبار حقيقي',
    mkStatusConfigured: 'الإعداد سليم',
    mkStatusConfiguredNote: 'غير مُتحقق منه لحد ما يوصل حدث اختبار حقيقي',
    mkStatusUnconfigured: 'غير مُعد',
    mkStatusUnconfiguredNote: 'ضيف معرّف التتبع وفعّل التكامل الأول',
    mkEventsSent: 'الأحداث اللي بتتبعت',
    mkFormatWrong: 'شكل المعرّف مش مطابق للمنصة دي.',
    mkFormatHint: 'الصق المعرّف زي ما هو من لوحة المنصة.',
    mkTesting: 'جارٍ الاختبار…',
    mkTestWaiting: 'افتح اللينك اللي فتحناه وقبل كوكيز التسويق، سيب الصفحة ثواني.',
    mkTestDone: 'وصل حدث الاختبار، التكامل بقى متصل.',
    mkHistory: 'سجل التغييرات',
    mkEventMap: 'ربط الأحداث',
    mkEventMapNote: 'دي الأحداث اللي الموقع بيبعتها، وما فيهاش أي بيانات عن المريض.',
    mkEventPageView: 'كل صفحة، مرة واحدة لكل فتحة',
    mkEventViewService: 'لما صفحة خدمة تتفتح',
    mkEventBookingStarted: 'لما نموذج الحجز يتفتح',
    mkEventBookingSubmitted: 'لما طلب الحجز يتقبل',
    mkConsentTitle: 'الموافقة',
    mkConsentBody: 'ما فيش أي طلب للمنصات دي قبل ما الزائر يوافق على كوكيز التسويق، ولو رفض أو سحب الموافقة بنشيل السكريبتات ونوقف الإرسال.',
    mkEnabled: 'مفعّل',
    mkDisabled: 'متوقف',
    mkEnabledLabel: 'مفعّل',
    mkTrackingId: 'معرّف التتبع',
    mkSave: 'حفظ',
    mkTest: 'اختبار',
    mkSaved: 'تم الحفظ',
    mkUpdated: 'آخر تحديث',
    saving: 'جارٍ الحفظ…',
    apApply: 'تطبيق',
    apFilters: 'الفلاتر',
    apRequired: 'مطلوب',
    apInvalidEmail: 'مش بريد إلكتروني صحيح',
    apTooShort: 'قصير جدًا',
    apTooSmall: 'أقل من المسموح',
    apClear: 'مسح',
    apLoading: 'جارٍ التحميل…',
    apEmpty: 'لا مواعيد مطابقة لهذه الفلاتر.',
    apOpen: 'فتح',
    apPage: 'صفحة',
    apOf: 'من',
    apPrev: 'السابق',
    apNext: 'التالي',
    apClose: 'إغلاق',
    apConfirm: 'تأكيد',
    apReject: 'رفض',
    apComplete: 'تعليم كمكتمل',
    apNoShow: 'لم يحضر',
    apCancel: 'إلغاء',
    apChangeTitle: 'تغيير التاريخ أو الوقت أو الخدمة',
    apDate: 'التاريخ',
    apTime: 'الوقت',
    apNotes: 'ملاحظات داخلية',
    apReason: 'السبب (اختياري)',
    apSave: 'حفظ التغييرات',
    apHistory: 'السجل',
    apNoHistory: 'لا سجل بعد.',
    apMin: 'دقيقة',
    ptTitle: 'المرضى',
    ptSearchHint: 'ابحث بالاسم أو الهاتف',
    ptSearch: 'بحث',
    ptEmpty: 'لا مرضى بعد.',
    ptName: 'الاسم',
    ptPhone: 'الهاتف',
    ptEmail: 'البريد',
    ptVisits: 'الزيارات',
    ptSaveNotes: 'حفظ الملاحظات',
    ptHistory: 'سجل المواعيد',
    ptNoAppointments: 'لا مواعيد بعد.',
    ptSubWord: 'ملف · بيانات التواصل وسجل الزيارات فقط',
    svcTitle: 'الخدمات',
    svcSub: 'الخدمات المفعّلة فقط تظهر على صفحة الحجز.',
    svcNew: 'خدمة جديدة',
    svcName: 'الاسم',
    svcDuration: 'المدة',
    svcPrice: 'السعر',
    svcOrder: 'الترتيب',
    svcEdit: 'تعديل',
    svcDeactivate: 'إيقاف',
    svcNameAr: 'الاسم (بالعربية)',
    svcNameEn: 'الاسم (بالإنجليزية)',
    svcDescAr: 'الوصف (بالعربية)',
    svcDescEn: 'الوصف (بالإنجليزية)',
    svcDurationMin: 'المدة (بالدقائق)',
    svcPriceOptional: 'السعر (اختياري)',
    svcOrderLabel: 'ترتيب العرض',
    svcActive: 'مفعّلة',
    svcInactive: 'موقوفة',
    svcSave: 'حفظ',
    svcSaving: 'جارٍ الحفظ…',
    svcConfirmDeactivate: 'إيقاف الخدمة',
    svcConfirmNote: 'المواعيد الحالية تحتفظ بسجلها.',
    svcEditTitle: 'تعديل الخدمة',
    svcNewTitle: 'خدمة جديدة',
    auTitle: 'سجل النشاط',
    auSub: 'حدث · لا تُسجَّل كلمات المرور ولا بيانات المرضى الطبية',
    auActionHint: 'بحث في الإجراء',
    auEntityHint: 'نوع الكيان (مثل Appointment)',
    auFilter: 'تصفية',
    auEmpty: 'لا يوجد نشاط بعد.',
    auWhen: 'الوقت',
    auWho: 'المستخدم',
    auAction: 'الإجراء',
    auEntity: 'الكيان',
    auDetails: 'التفاصيل',
    auHide: 'إخفاء',
    auSystem: 'عام / النظام',
    avTitle: 'ساعات العمل والإتاحة',
    avSub: 'هذه القواعد تحدد الأوقات المعروضة على الموقع. التوقيت بتوقيت العيادة.',
    avHours: 'ساعات العمل',
    avBreaks: 'فترات الراحة',
    avRemove: 'حذف',
    avNoBreaks: 'لا توجد فترات راحة.',
    avLabelOptional: 'الوصف (اختياري)',
    avAddBreak: 'إضافة فترة راحة',
    avHolidays: 'الإجازات',
    avNoHolidays: 'لا توجد إجازات.',
    avNameAr: 'الاسم (بالعربية)',
    avNameEn: 'الاسم (بالإنجليزية)',
    avAddHoliday: 'إضافة إجازة',
    avClosures: 'إغلاقات مؤقتة',
    avOpens: 'يفتح',
    avCloses: 'يغلق',
    avFrom: 'من',
    avTo: 'إلى',
    avFrom: 'من',
    avTime: 'الوقت',
    avBreakFrom: 'بداية الراحة',
    avBreakTo: 'نهاية الراحة',
    avHolidayDate: 'تاريخ الإجازة',
    avPickDate: 'اختر التاريخ',
    avClosureNeeds: 'حدّد تاريخ ووقت البداية والنهاية أولًا.',
    avNoClosures: 'لا توجد إغلاقات.',
    avReason: 'السبب',
    avAddClosure: 'إضافة إغلاق',
    avRules: 'قواعد الحجز',
    avSlotStep: 'خطوة المواعيد (بالدقائق)',
    avLeadTime: 'أقل مدة قبل الموعد (بالدقائق)',
    avDaysAhead: 'عدد الأيام المتاحة للحجز',
    avSaveRules: 'حفظ القواعد',
    avSave: 'حفظ',
    stTitle: 'الفريق والصلاحيات',
    stSub: 'الصلاحيات مطبقة على الخادم، وليست مخفية في الواجهة فقط.',
    stNew: 'عضو فريق جديد',
    stName: 'الاسم',
    stEmail: 'البريد الإلكتروني',
    stRole: 'الدور',
    stLastLogin: 'آخر دخول',
    stStatus: 'الحالة',
    stEdit: 'تعديل',
    stDelete: 'حذف',
    stRoles: 'الأدوار',
    stNewRole: 'دور جديد',
    stFullName: 'الاسم بالكامل',
    stNewPassword: 'كلمة مرور جديدة (اتركها فارغة للإبقاء على الحالية)',
    stPassword: 'كلمة المرور',
    stActive: 'الحساب مفعّل',
    stDescription: 'الوصف',
    stPermissions: 'الصلاحيات',
    stEditUser: 'تعديل عضو الفريق',
    stNewUserTitle: 'عضو فريق جديد',
    stEditRole: 'تعديل الدور',
    stNewRoleTitle: 'دور جديد',
    stLoading: 'جارٍ التحميل…',
    stStaffWord: 'عضو',
    stPermWord: 'صلاحية',
    stBuiltIn: 'دور أساسي',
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
    calTitle: 'Calendar',
    calToday: 'Today',
    calWeek: 'Week',
    calMonth: 'Month',
    calDay: 'Day',
    calNew: 'New appointment',
    calClosed: 'Closed',
    calMore: 'more',
    calHint: 'Click any empty slot to open the booking form at that time.',
    calEmpty: 'No appointments in this period.',
    calCreate: 'Create appointment',
    calCreating: 'Saving…',
    calCreated: 'Appointment created',
    calService: 'Service',
    calName: 'Patient name',
    calPhone: 'Phone',
    calEmail: 'Email (optional)',
    calLegend: 'Status',
    calOpen: 'Working hours',
    apTitle: 'Appointments',
    apTotalWord: 'total',
    apSearch: 'Search',
    apSearchHint: 'Name, phone or reference',
    apStatus: 'Status',
    apService: 'Service',
    apFrom: 'From',
    apTo: 'To',
    apAny: 'Any',
    apAnyDate: 'Any date',
    roleOwner: 'Owner',
    roleAdmin: 'Admin',
    roleManager: 'Manager',
    roleReceptionist: 'Receptionist',
    errValidation: 'Some details are missing or invalid.',
    errUnauthorized: 'Your session ended. Please sign in again.',
    errForbidden: 'You do not have permission for this action.',
    errNotFound: 'That item no longer exists.',
    errConflict: 'That clashes with something else. Check the state and try again.',
    errRateLimited: 'Too many attempts. Please wait a moment.',
    errGeneric: 'Something went wrong. Please try again.',
    stDeleteUserAsk: 'Delete user',
    stDeleteUserNote: 'Their session ends immediately.',
    stDeleteRoleAsk: 'Delete role',
    mkIntro: 'Pixels load only after a visitor accepts marketing cookies. Patient names, phone numbers and appointment details are never sent to these platforms.',
    mkStatusConnected: 'Connected',
    mkStatusConnectedNote: 'Script loads, test event sent',
    mkStatusConfigured: 'Configuration OK',
    mkStatusConfiguredNote: 'Not verified until a real test event is observed',
    mkStatusUnconfigured: 'Not configured',
    mkStatusUnconfiguredNote: 'Add a tracking ID and enable the integration first',
    mkEventsSent: 'Events sent',
    mkFormatWrong: 'This ID does not match the platform format.',
    mkFormatHint: 'Paste the ID exactly as the platform shows it.',
    mkTesting: 'Testing…',
    mkTestWaiting: 'Open the page we just opened, accept marketing cookies, and leave it for a few seconds.',
    mkTestDone: 'The test event arrived. This integration is connected.',
    mkHistory: 'Change history',
    mkEventMap: 'Event mapping',
    mkEventMapNote: 'These are the events the site sends. None of them carries patient data.',
    mkEventPageView: 'Every page, once per page view',
    mkEventViewService: 'A service page is opened',
    mkEventBookingStarted: 'The booking form is opened',
    mkEventBookingSubmitted: 'A booking request is accepted',
    mkConsentTitle: 'Consent',
    mkConsentBody: 'No request reaches these platforms before a visitor accepts marketing cookies. If they reject or withdraw, the scripts are removed and sending stops.',
    mkEnabled: 'Enabled',
    mkDisabled: 'Disabled',
    mkEnabledLabel: 'Enabled',
    mkTrackingId: 'Tracking ID',
    mkSave: 'Save',
    mkTest: 'Test',
    mkSaved: 'saved',
    mkUpdated: 'Updated',
    saving: 'Saving…',
    apApply: 'Apply',
    apFilters: 'Filters',
    apRequired: 'is required',
    apInvalidEmail: 'is not a valid email',
    apTooShort: 'is too short',
    apTooSmall: 'is below the allowed minimum',
    apClear: 'Clear',
    apLoading: 'Loading…',
    apEmpty: 'No appointments match these filters.',
    apOpen: 'Open',
    apPage: 'Page',
    apOf: 'of',
    apPrev: 'Previous',
    apNext: 'Next',
    apClose: 'Close',
    apConfirm: 'Confirm',
    apReject: 'Reject',
    apComplete: 'Mark completed',
    apNoShow: 'No-show',
    apCancel: 'Cancel',
    apChangeTitle: 'Change date, time or service',
    apDate: 'Date',
    apTime: 'Time',
    apNotes: 'Internal notes',
    apReason: 'Reason (optional)',
    apSave: 'Save changes',
    apHistory: 'History',
    apNoHistory: 'No history yet.',
    apMin: 'min',
    ptTitle: 'Patients',
    ptSearchHint: 'Search by name or phone',
    ptSearch: 'Search',
    ptEmpty: 'No patients yet.',
    ptName: 'Name',
    ptPhone: 'Phone',
    ptEmail: 'Email',
    ptVisits: 'Visits',
    ptSaveNotes: 'Save notes',
    ptHistory: 'Appointment history',
    ptNoAppointments: 'No appointments yet.',
    ptSubWord: 'records · contact details and visit history only',
    svcTitle: 'Services',
    svcSub: 'Only active services can be booked on the website.',
    svcNew: 'New service',
    svcName: 'Name',
    svcDuration: 'Duration',
    svcPrice: 'Price',
    svcOrder: 'Order',
    svcEdit: 'Edit',
    svcDeactivate: 'Deactivate',
    svcNameAr: 'Name (Arabic)',
    svcNameEn: 'Name (English)',
    svcDescAr: 'Description (Arabic)',
    svcDescEn: 'Description (English)',
    svcDurationMin: 'Duration (minutes)',
    svcPriceOptional: 'Price (optional)',
    svcOrderLabel: 'Display order',
    svcActive: 'Active',
    svcInactive: 'Inactive',
    svcSave: 'Save',
    svcSaving: 'Saving…',
    svcConfirmDeactivate: 'Deactivate',
    svcConfirmNote: 'Existing appointments keep their record.',
    svcEditTitle: 'Edit service',
    svcNewTitle: 'New service',
    auTitle: 'Audit log',
    auSub: 'entries · passwords and patient medical data are never logged',
    auActionHint: 'Action contains…',
    auEntityHint: 'Entity type (e.g. Appointment)',
    auFilter: 'Filter',
    auEmpty: 'Nothing logged yet.',
    auWhen: 'When',
    auWho: 'Who',
    auAction: 'Action',
    auEntity: 'Entity',
    auDetails: 'Details',
    auHide: 'Hide',
    auSystem: 'Public / system',
    avTitle: 'Working hours & availability',
    avSub: 'These rules drive the slots the website offers. Times are clinic time.',
    avHours: 'Opening hours',
    avBreaks: 'Break periods',
    avRemove: 'Remove',
    avNoBreaks: 'No breaks configured.',
    avLabelOptional: 'Label (optional)',
    avAddBreak: 'Add break',
    avHolidays: 'Holidays',
    avNoHolidays: 'No holidays configured.',
    avNameAr: 'Name (Arabic)',
    avNameEn: 'Name (English)',
    avAddHoliday: 'Add holiday',
    avClosures: 'Temporary closures',
    avOpens: 'Opens',
    avCloses: 'Closes',
    avFrom: 'From',
    avTo: 'to',
    avFrom: 'from',
    avTime: 'Time',
    avBreakFrom: 'Break starts',
    avBreakTo: 'Break ends',
    avHolidayDate: 'Holiday date',
    avPickDate: 'Pick a date',
    avClosureNeeds: 'Set the start and end date and time first.',
    avNoClosures: 'No closures configured.',
    avReason: 'Reason',
    avAddClosure: 'Add closure',
    avRules: 'Booking rules',
    avSlotStep: 'Slot step (minutes)',
    avLeadTime: 'Minimum lead time (minutes)',
    avDaysAhead: 'Bookable days ahead',
    avSaveRules: 'Save rules',
    avSave: 'Save',
    stTitle: 'Staff & roles',
    stSub: 'Permissions are enforced on the server, not just hidden in the interface.',
    stNew: 'New staff member',
    stName: 'Name',
    stEmail: 'Email',
    stRole: 'Role',
    stLastLogin: 'Last login',
    stStatus: 'Status',
    stEdit: 'Edit',
    stDelete: 'Delete',
    stRoles: 'Roles',
    stNewRole: 'New role',
    stFullName: 'Full name',
    stNewPassword: 'New password (leave empty to keep)',
    stPassword: 'Password',
    stActive: 'Account is active',
    stDescription: 'Description',
    stPermissions: 'Permissions',
    stEditUser: 'Edit staff member',
    stNewUserTitle: 'New staff member',
    stEditRole: 'Edit role',
    stNewRoleTitle: 'New role',
    stLoading: 'Loading…',
    stStaffWord: 'staff',
    stPermWord: 'permissions',
    stBuiltIn: 'built-in',
  },
} as const

type Key = keyof typeof MESSAGES.en

export function useAdminI18n() {
  const { user } = useAdminAuth()
  // The account's saved language is the truth; the cookie carries it for a
  // visitor who is not signed in yet, such as the login screen.
  const cookie = useCookie<AdminLocale>('sorriso-admin-locale', { maxAge: 60 * 60 * 24 * 365, sameSite: 'lax', path: '/' })
  const locale = useState<AdminLocale>('admin-locale', () => (user.value?.locale as AdminLocale) ?? cookie.value ?? 'ar')

  /**
   * The device choice wins. When /auth/me resolves, an empty cookie adopts the
   * account's language; a cookie that differs is the choice someone just made
   * here, so it is applied and saved back to the account instead of being
   * overwritten by it.
   */
  watch(
    () => user.value?.locale,
    (value) => {
      if (value !== 'ar' && value !== 'en') return
      if (!cookie.value) {
        cookie.value = value
        locale.value = value
        return
      }
      if (cookie.value === value) return
      locale.value = cookie.value
      const api = useApi()
      api.patch('/auth/me', { locale: cookie.value }).catch(() => {
        // The choice still applies on this device; only the save failed.
      })
    },
    { immediate: true },
  )

  const dir = computed(() => (locale.value === 'ar' ? 'rtl' : 'ltr'))

  function t(key: Key): string {
    return MESSAGES[locale.value][key] ?? MESSAGES.en[key] ?? key
  }

  async function setLocale(next: AdminLocale) {
    locale.value = next
    cookie.value = next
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

  /** One digit style per language: Arabic-Indic digits in Arabic, Latin digits in English. */
  function num(value: number | string | null | undefined): string {
    if (value === null || value === undefined || value === '') return ''
    const parsed = typeof value === 'number' ? value : Number(value)
    return Number.isFinite(parsed) ? numberFormat.value.format(parsed) : String(value)
  }

  /**
   * The clinic-local calendar day of an ISO value, as digits. Arabic date styles
   * carry right-to-left marks that flip the visual order, so the parts are put
   * together here: one order everywhere, day/month/year, one digit style.
   */
  function dayParts(iso: string): { day: string; month: string; year: string } | null {
    if (!iso) return null
    const date = new Date(iso)
    if (Number.isNaN(date.getTime())) return null
    const [year, month, day] = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Africa/Cairo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date).split('-')
    return year && month && day ? { day, month, year } : null
  }

  /** Years are never grouped: ٢٠٢٦, not ٢٬٠٢٦. */
  function yearDigits(value: string | number): string {
    const parsed = typeof value === 'number' ? value : Number(value)
    if (!Number.isFinite(parsed)) return String(value)
    return new Intl.NumberFormat(locale.value === 'ar' ? 'ar-EG' : 'en-GB', { useGrouping: false }).format(parsed)
  }

  /** ٢٣/١٢/٢٠٢٦ in Arabic, 23/12/2026 in English. */
  function formatDay(iso: string): string {
    const parts = dayParts(iso)
    if (!parts) return ''
    return `${num(parts.day)}/${num(parts.month)}/${yearDigits(parts.year)}`
  }

  /** ٢:٠٠ م in Arabic, 2:00 pm in English. */
  function formatClock(iso: string): string {
    const date = new Date(iso)
    if (Number.isNaN(date.getTime())) return ''
    return new Intl.DateTimeFormat(locale.value === 'ar' ? 'ar-EG' : 'en-GB', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Africa/Cairo',
    }).format(date)
  }


  /**
   * The API answers in English with a code. The dashboard shows the clinic's
   * language, so the code is mapped here instead of printing the raw message.
   */
  const ERROR_KEYS: Record<string, Key> = {
    VALIDATION_ERROR: 'errValidation',
    BAD_REQUEST: 'errValidation',
    UNAUTHORIZED: 'errUnauthorized',
    FORBIDDEN: 'errForbidden',
    NOT_FOUND: 'errNotFound',
    CONFLICT: 'errConflict',
    SLOT_UNAVAILABLE: 'errConflict',
    RATE_LIMITED: 'errRateLimited',
    INTERNAL_ERROR: 'errGeneric',
  }
  const ERROR_STATUS: Record<number, Key> = {
    400: 'errValidation',
    401: 'errUnauthorized',
    403: 'errForbidden',
    404: 'errNotFound',
    409: 'errConflict',
    429: 'errRateLimited',
  }

  const ROLE_KEYS: Record<string, Key> = {
    OWNER: 'roleOwner',
    ADMIN: 'roleAdmin',
    MANAGER: 'roleManager',
    RECEPTIONIST: 'roleReceptionist',
  }

  /** Built-in role codes read as words in the dashboard's language. */
  function roleName(name: string | null | undefined): string {
    const key = name ? ROLE_KEYS[name] : undefined
    return key ? t(key) : (name ?? '')
  }

  function errorText(error: unknown): string {
    const err = error as { code?: string; status?: number; message?: string } | null
    const byCode = err?.code ? ERROR_KEYS[err.code] : undefined
    if (byCode) return t(byCode)
    const byStatus = err?.status ? ERROR_STATUS[err.status] : undefined
    if (byStatus) return t(byStatus)
    if (locale.value === 'ar') return t('errGeneric')
    return err?.message || t('errGeneric')
  }

  function formatDate(iso: string, withTime = true): string {
    const day = formatDay(iso)
    if (!day) return ''
    return withTime ? `${day}${locale.value === 'ar' ? '،' : ','} ${formatClock(iso)}` : day
  }

  /** Service names are bilingual in the database; show the one that matches the UI. */
  function serviceName(service: { nameAr?: string; nameEn?: string } | null | undefined): string {
    if (!service) return ''
    return locale.value === 'ar' ? service.nameAr || service.nameEn || '' : service.nameEn || service.nameAr || ''
  }

  return { locale, dir, t, setLocale, formatDate, formatDay, formatClock, serviceName, roleName, numberFormat, num, yearDigits, errorText }
}
