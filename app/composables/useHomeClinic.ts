export interface HomeClinicInfo {
  phone: string
  whatsapp: string
  hours: string
  address: string
}

export interface HomeReviewItem {
  id: string
  author: string
  text: string
  rating: number
}

// Keep empty until real client-confirmed phone, WhatsApp, hours, and reviews are supplied.
export const CLINIC: HomeClinicInfo = {
  phone: '',
  whatsapp: '',
  hours: '',
  address: 'ذا جيت بلازا مول، الشيخ زايد، الجيزة',
}

export const REVIEWS: HomeReviewItem[] = []

/**
 * Splits Arabic (or mixed) copy into whole words only — never individual
 * characters — so connected Arabic letterforms are always preserved.
 */
export function splitArabicWords(text: string): string[] {
  return text.trim().split(/\s+/).filter(Boolean)
}
