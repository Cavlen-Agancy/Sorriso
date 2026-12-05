// Default expense categories (Roadmap Phase 10), seeded lazily on first use.

const DEFAULTS: { nameDe: string, nameEn: string, sortOrder: number }[] = [
  { nameDe: 'Rent', nameEn: 'Rent', sortOrder: 0 },
  { nameDe: 'Salaries', nameEn: 'Salaries', sortOrder: 1 },
  { nameDe: 'Supplies', nameEn: 'Supplies', sortOrder: 2 },
  { nameDe: 'Utilities', nameEn: 'Utilities', sortOrder: 3 },
  { nameDe: 'Marketing', nameEn: 'Marketing', sortOrder: 4 },
  { nameDe: 'Equipment', nameEn: 'Equipment', sortOrder: 5 },
  { nameDe: 'Taxes & fees', nameEn: 'Taxes & fees', sortOrder: 6 },
  { nameDe: 'Other', nameEn: 'Other', sortOrder: 7 },
]

/** Ensure default categories exist (idempotent, runs when empty). */
export async function ensureDefaultCategories(): Promise<void> {
  const count = await prisma.expenseCategory.count()
  if (count > 0) return
  await prisma.expenseCategory.createMany({ data: DEFAULTS })
}
