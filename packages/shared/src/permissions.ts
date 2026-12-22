/** Every permission the system understands. Stored on Permission.code. */
export const PERMISSIONS = [
  'VIEW_DASHBOARD',
  'VIEW_APPOINTMENTS',
  'CREATE_APPOINTMENTS',
  'UPDATE_APPOINTMENTS',
  'CANCEL_APPOINTMENTS',
  'MANAGE_SERVICES',
  'MANAGE_PATIENTS',
  'MANAGE_WORKING_HOURS',
  'MANAGE_STAFF',
  'MANAGE_ROLES',
  'MANAGE_SETTINGS',
  'MANAGE_MARKETING',
  'VIEW_AUDIT_LOGS',
] as const

export type PermissionCode = (typeof PERMISSIONS)[number]

export const PERMISSION_LABELS: Record<PermissionCode, { en: string; ar: string }> = {
  VIEW_DASHBOARD: { en: 'View dashboard', ar: 'عرض لوحة التحكم' },
  VIEW_APPOINTMENTS: { en: 'View appointments', ar: 'عرض المواعيد' },
  CREATE_APPOINTMENTS: { en: 'Create appointments', ar: 'إنشاء مواعيد' },
  UPDATE_APPOINTMENTS: { en: 'Update appointments', ar: 'تعديل المواعيد' },
  CANCEL_APPOINTMENTS: { en: 'Cancel appointments', ar: 'إلغاء المواعيد' },
  MANAGE_SERVICES: { en: 'Manage services', ar: 'إدارة الخدمات' },
  MANAGE_PATIENTS: { en: 'Manage patients', ar: 'إدارة المرضى' },
  MANAGE_WORKING_HOURS: { en: 'Manage working hours', ar: 'إدارة ساعات العمل' },
  MANAGE_STAFF: { en: 'Manage staff', ar: 'إدارة الفريق' },
  MANAGE_ROLES: { en: 'Manage roles and permissions', ar: 'إدارة الأدوار والصلاحيات' },
  MANAGE_SETTINGS: { en: 'Manage settings', ar: 'إدارة الإعدادات' },
  MANAGE_MARKETING: { en: 'Manage marketing integrations', ar: 'إدارة التسويق' },
  VIEW_AUDIT_LOGS: { en: 'View audit logs', ar: 'عرض سجل النشاط' },
}

/** Built-in roles. Custom roles can be created on top of these. */
export const SYSTEM_ROLES = {
  OWNER: 'OWNER',
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  RECEPTIONIST: 'RECEPTIONIST',
} as const

export type SystemRoleName = (typeof SYSTEM_ROLES)[keyof typeof SYSTEM_ROLES]

/** Default permission set for each built-in role. */
export const DEFAULT_ROLE_PERMISSIONS: Record<SystemRoleName, PermissionCode[]> = {
  OWNER: [...PERMISSIONS],
  ADMIN: [...PERMISSIONS],
  MANAGER: [
    'VIEW_DASHBOARD',
    'VIEW_APPOINTMENTS',
    'CREATE_APPOINTMENTS',
    'UPDATE_APPOINTMENTS',
    'CANCEL_APPOINTMENTS',
    'MANAGE_SERVICES',
    'MANAGE_PATIENTS',
    'MANAGE_WORKING_HOURS',
    'VIEW_AUDIT_LOGS',
  ],
  RECEPTIONIST: [
    'VIEW_DASHBOARD',
    'VIEW_APPOINTMENTS',
    'CREATE_APPOINTMENTS',
    'UPDATE_APPOINTMENTS',
    'MANAGE_PATIENTS',
  ],
}
