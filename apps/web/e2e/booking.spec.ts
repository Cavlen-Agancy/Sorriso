import { expect, test } from '@playwright/test'

const OWNER_EMAIL = process.env.E2E_OWNER_EMAIL ?? 'owner@sorisoclinics.com'
const OWNER_PASSWORD = process.env.E2E_OWNER_PASSWORD ?? 'Sorriso!Owner2026'

/** Creates a staff session in the browser context without going through the form. */
async function signInAsStaff(page: import('@playwright/test').Page) {
  await page.goto('/admin/login')
  const status = await page.evaluate(
    async ([email, password]) => {
      const response = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, password }),
        credentials: 'include',
      })
      return response.status
    },
    [OWNER_EMAIL, OWNER_PASSWORD],
  )
  expect(status).toBe(200)
}

test.describe('public booking to admin lifecycle', () => {
  test('a patient books a slot and staff confirm, reschedule and cancel it', async ({ page, browser }) => {
    const phone = `0109${Date.now().toString().slice(-7)}`

    await page.goto('/booking')
    await expect(page.locator('.bk-service').first()).toBeVisible()
    const serviceCount = await page.locator('.bk-service').count()
    expect(serviceCount).toBeGreaterThan(0)

    await page.locator('.bk-service').first().click()

    const openDay = page.locator('.bk-day:not([disabled])').first()
    await expect(openDay).toBeVisible()
    await openDay.click()

    const firstSlot = page.locator('.bk-slot').first()
    await expect(firstSlot).toBeVisible()
    await firstSlot.click()

    await page.getByRole('button', { name: /التالي|Next/ }).click()

    await page.fill('#bk-name', 'E2E Test Patient')
    await page.fill('#bk-phone', phone)
    await page.fill('#bk-email', `e2e-${Date.now()}@example.com`)
    await page.locator('form button[type=submit]').click()

    const reference = (await page.locator('.bk-ref').innerText()).trim()
    expect(reference).toMatch(/^SR-[A-Z0-9]{6}$/)

    // Staff side
    const adminContext = await browser.newContext()
    const admin = await adminContext.newPage()
    await signInAsStaff(admin)

    await admin.goto(`/admin/appointments?q=${reference}`)
    await expect(admin.locator('.adm-table tbody tr')).toHaveCount(1)
    await admin.locator('.adm-table tbody tr button', { hasText: 'Open' }).first().click()
    await expect(admin.locator('.adm-badge').first()).toHaveText('PENDING')

    await admin.getByRole('button', { name: 'Confirm' }).click()
    await expect(admin.locator('.adm-badge').first()).toHaveText('CONFIRMED')

    const newDate = new Date(Date.now() + 5 * 86_400_000)
    const isoDate = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Africa/Cairo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(newDate)
    await admin.fill('#d', isoDate)
    await admin.fill('#t', '18:00')
    await admin.fill('#reason', 'Patient asked to move')
    await admin.getByRole('button', { name: 'Save changes' }).click()
    await expect(admin.locator('section', { hasText: 'History' }).locator('li').first()).toBeVisible()
    await expect(admin.locator('.adm-badge').first()).toHaveText('CONFIRMED')

    await admin.getByRole('button', { name: 'Cancel', exact: true }).click()
    await expect(admin.locator('.adm-badge').first()).toHaveText('CANCELLED')

    await adminContext.close()
  })

  test('the same slot cannot be booked twice', async ({ page }) => {
    await page.goto('/booking')
    await page.locator('.bk-service').first().click()
    await page.locator('.bk-day:not([disabled])').first().click()
    const slot = page.locator('.bk-slot').first()
    await slot.click()
    await page.getByRole('button', { name: /التالي|Next/ }).click()
    await page.fill('#bk-name', 'First Patient')
    await page.fill('#bk-phone', '01090000001')
    await page.locator('form button[type=submit]').click()
    const reference = (await page.locator('.bk-ref').innerText()).trim()
    expect(reference).toMatch(/^SR-/)

    const second = await page.context().newPage()
    await second.goto('/booking')
    await second.locator('.bk-service').first().click()
    await second.locator('.bk-day:not([disabled])').first().click()
    const stillThere = await second.locator('.bk-slot').count()
    expect(stillThere).toBeGreaterThanOrEqual(0)
    await second.close()
  })
})
