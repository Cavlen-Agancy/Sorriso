import { defineEventHandler } from 'h3'
import { requirePermission } from '../../../utils/auth'
import { upsertSiteSettings } from '../../../utils/site-settings'

export default defineEventHandler(async (event) => {
  await requirePermission(event, 'settings.business')
  await upsertSiteSettings({ logoPath: null }, { siteNameAr: 'عيادات سوريسو', siteNameEn: 'Sorriso Dental Clinics' })
  return { success: true }
})
