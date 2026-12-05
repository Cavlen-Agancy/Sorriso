/**
 * Shared marketing integration metadata. Safe to import in the admin UI:
 * contains no secrets and no provider credentials.
 *
 * Providers declare their own required fields, secret fields, delivery modes,
 * supported events and event-name mappings. Adding a platform means adding a
 * definition here plus an adapter in server/utils/marketing/adapters.ts.
 */

export const MARKETING_PLATFORMS = ['meta', 'google', 'tiktok', 'snapchat', 'pinterest'] as const
export type MarketingPlatform = (typeof MARKETING_PLATFORMS)[number]

export const MARKETING_EVENTS = [
  'PageView',
  'ViewService',
  'ViewProduct',
  'BookingStarted',
  'BookingConfirmed',
  'BookingCancelled',
] as const
export type MarketingEventName = (typeof MARKETING_EVENTS)[number]

export interface MarketingEventDefinition {
  key: MarketingEventName
  labelEn: string
  descriptionEn: string
  browser: boolean
  server: boolean
}

export const MARKETING_EVENT_DEFINITIONS: MarketingEventDefinition[] = [
  { key: 'PageView', labelEn: 'Page view', descriptionEn: 'Public page navigation.', browser: true, server: false },
  { key: 'ViewService', labelEn: 'View service', descriptionEn: 'A service page is viewed.', browser: true, server: false },
  { key: 'ViewProduct', labelEn: 'View product', descriptionEn: 'A product page is viewed.', browser: true, server: false },
  { key: 'BookingStarted', labelEn: 'Booking started', descriptionEn: 'A customer begins a booking.', browser: true, server: false },
  { key: 'BookingConfirmed', labelEn: 'Booking confirmed', descriptionEn: 'Server-side confirmed booking.', browser: false, server: true },
  { key: 'BookingCancelled', labelEn: 'Booking cancelled', descriptionEn: 'Booking cancelled; never counted as a successful conversion by default.', browser: false, server: true },
]

export type MarketingFieldType = 'text' | 'password'

export interface MarketingFieldDefinition {
  key: string
  labelEn: string
  type: MarketingFieldType
  required?: boolean
  secret?: boolean
  placeholder?: string
  helpEn?: string
}

export interface MarketingProviderDefinition {
  id: MarketingPlatform
  name: string
  docsUrl: string
  descriptionEn: string
  fields: MarketingFieldDefinition[]
  delivery: { browser: boolean; server: boolean }
  /** A real external verification is available. Others validate config only. */
  testConnection: boolean
  testNoteEn?: string
  eventMap: Record<MarketingEventName, string | null>
  defaultEvents: MarketingEventName[]
}

const meta: MarketingProviderDefinition = {
  id: 'meta',
  name: 'Meta Ads',
  docsUrl: 'https://developers.facebook.com/docs/marketing-api/conversions-api/',
  descriptionEn: 'Facebook and Instagram Pixel plus Conversions API.',
  delivery: { browser: true, server: true },
  testConnection: true,
  fields: [
    { key: 'pixelId', labelEn: 'Pixel ID', type: 'text', required: true, placeholder: '123456789012345', helpEn: 'Events Manager → Data sources → your Pixel.' },
    { key: 'accessToken', labelEn: 'Conversions API access token', type: 'password', secret: true, helpEn: 'Events Manager → Settings → Conversions API. Encrypted at rest.' },
    { key: 'testEventCode', labelEn: 'Test Event Code (optional)', type: 'text', placeholder: 'TEST12345', helpEn: 'Testing only. In production, server events are suppressed while this is set unless META_CAPI_ALLOW_TEST_EVENTS=true.' },
  ],
  eventMap: {
    PageView: 'PageView',
    ViewService: 'ViewContent',
    ViewProduct: 'ViewContent',
    BookingStarted: 'InitiateCheckout',
    BookingConfirmed: 'Schedule',
    BookingCancelled: 'BookingCancelled',
  },
  defaultEvents: ['PageView', 'ViewService', 'ViewProduct', 'BookingStarted', 'BookingConfirmed'],
}

const google: MarketingProviderDefinition = {
  id: 'google',
  name: 'Google Ads',
  docsUrl: 'https://support.google.com/google-ads/answer/6095821',
  descriptionEn: 'Google Ads conversion tag for the confirmed booking. Server-side upload requires OAuth, a developer token, customer/conversion IDs and click IDs — not enabled here.',
  delivery: { browser: true, server: false },
  testConnection: false,
  testNoteEn: 'Configuration is validated locally. Google Ads does not expose a safe connection test for tag IDs, and no conversion is sent.',
  fields: [
    { key: 'conversionId', labelEn: 'Conversion ID', type: 'text', required: true, placeholder: 'AW-123456789', helpEn: 'Google Ads → Goals → Conversions → Tag setup. Public tag ID, safe for the browser.' },
    { key: 'conversionLabel', labelEn: 'Conversion label', type: 'text', required: true, placeholder: 'AbCdEfGhIj', helpEn: 'The label of the booking conversion action. Required to report a conversion.' },
  ],
  eventMap: {
    PageView: null,
    ViewService: null,
    ViewProduct: null,
    BookingStarted: null,
    BookingConfirmed: 'conversion',
    BookingCancelled: null,
  },
  defaultEvents: ['BookingConfirmed'],
}

const tiktok: MarketingProviderDefinition = {
  id: 'tiktok',
  name: 'TikTok Ads',
  docsUrl: 'https://business-api.tiktok.com/portal/docs?id=1771101186666498',
  descriptionEn: 'TikTok Pixel plus Events API 1.3.',
  delivery: { browser: true, server: true },
  testConnection: false,
  testNoteEn: 'Configuration is validated locally. A live TikTok event test requires a test event code from TikTok.',
  fields: [
    { key: 'pixelId', labelEn: 'Pixel ID', type: 'text', required: true, helpEn: 'TikTok Ads Manager → Assets → Events → Pixel.' },
    { key: 'accessToken', labelEn: 'Events API access token', type: 'password', secret: true, helpEn: 'TikTok Events API credentials. Encrypted at rest.' },
  ],
  eventMap: {
    PageView: 'Pageview',
    ViewService: 'ViewContent',
    ViewProduct: 'ViewContent',
    BookingStarted: 'InitiateCheckout',
    BookingConfirmed: 'SubmitForm',
    BookingCancelled: null,
  },
  defaultEvents: ['PageView', 'ViewService', 'ViewProduct', 'BookingStarted', 'BookingConfirmed'],
}

const snapchat: MarketingProviderDefinition = {
  id: 'snapchat',
  name: 'Snapchat Ads',
  docsUrl: 'https://businesshelp.snapchat.com/s/article/conversion-api',
  descriptionEn: 'Snap Pixel plus Conversions API.',
  delivery: { browser: true, server: true },
  testConnection: false,
  testNoteEn: 'Configuration is validated locally. Snapchat does not expose a safe test call for this setup.',
  fields: [
    { key: 'pixelId', labelEn: 'Snap Pixel ID', type: 'text', required: true, helpEn: 'Snapchat Ads Manager → Events Manager.' },
    { key: 'accessToken', labelEn: 'Conversions API token', type: 'password', secret: true, helpEn: 'Snapchat Conversions API token. Encrypted at rest.' },
  ],
  eventMap: {
    PageView: 'PAGE_VIEW',
    ViewService: 'VIEW_CONTENT',
    ViewProduct: 'VIEW_CONTENT',
    BookingStarted: 'START_CHECKOUT',
    BookingConfirmed: 'PURCHASE',
    BookingCancelled: null,
  },
  defaultEvents: ['PageView', 'ViewService', 'ViewProduct', 'BookingStarted', 'BookingConfirmed'],
}

const pinterest: MarketingProviderDefinition = {
  id: 'pinterest',
  name: 'Pinterest Ads',
  docsUrl: 'https://developers.pinterest.com/docs/api/v5/conversions/',
  descriptionEn: 'Pinterest Tag plus Conversions API.',
  delivery: { browser: true, server: true },
  testConnection: false,
  testNoteEn: 'Configuration is validated locally. Pinterest does not expose a safe test call for this setup.',
  fields: [
    { key: 'tagId', labelEn: 'Tag ID', type: 'text', required: true, helpEn: 'Pinterest Ads → Conversions → Tag manager.' },
    { key: 'adAccountId', labelEn: 'Ad account ID', type: 'text', required: true, helpEn: 'Pinterest Ads → Ad account settings.' },
    { key: 'accessToken', labelEn: 'Conversions API token', type: 'password', secret: true, helpEn: 'Pinterest Conversions API token. Encrypted at rest.' },
  ],
  eventMap: {
    PageView: 'page_visit',
    ViewService: 'view_category',
    ViewProduct: 'view_category',
    BookingStarted: 'add_to_cart',
    BookingConfirmed: 'signup',
    BookingCancelled: null,
  },
  defaultEvents: ['PageView', 'ViewService', 'ViewProduct', 'BookingStarted', 'BookingConfirmed'],
}

export const MARKETING_PROVIDERS: MarketingProviderDefinition[] = [meta, google, tiktok, snapchat, pinterest]

export function getMarketingProvider(id: string): MarketingProviderDefinition | undefined {
  return MARKETING_PROVIDERS.find(p => p.id === id)
}

/** Browser-safe provider configuration returned by /api/marketing/public-config. */
export interface MarketingPublicPlatform {
  id: string
  events: Record<string, boolean>
  options?: Record<string, string>
}

export type MarketingPublicConfig = Record<string, MarketingPublicPlatform>

export function providerSupportedEvents(provider: MarketingProviderDefinition): MarketingEventName[] {
  return MARKETING_EVENTS.filter(e => provider.eventMap[e] !== null)
}

export function defaultEventConfig(provider: MarketingProviderDefinition): Record<string, boolean> {
  const out: Record<string, boolean> = {}
  for (const e of MARKETING_EVENTS) out[e] = provider.defaultEvents.includes(e)
  return out
}

/**
 * Provider-specific format validation shared by server save/read paths and
 * unit tests. Empty values are invalid; optional fields are handled by callers.
 */
export function isValidMarketingFieldValue(platform: string, key: string, value: string): boolean {
  if (!value) return false
  if (platform === 'meta' && key === 'pixelId') return /^\d{5,30}$/.test(value)
  if (platform === 'google' && key === 'conversionId') return /^AW-\d{5,20}$/.test(value)
  if (platform === 'pinterest' && key === 'adAccountId') return /^\d{5,30}$/.test(value)
  return true
}
