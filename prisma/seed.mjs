// Base data for a fresh Sorriso database. Safe to re-run: it only creates what
// is missing and never overwrites anything edited in the admin panel.
//
//   - Super admin (needs SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD).
//   - Site settings row (only when none exists; timezone defaults to Africa/Cairo).
//   - Starter services, only when the Service table is empty.
//   - Opening hours, only when the WorkingHours table is empty.
//   - One bookable STAFF user + profile, only when no real STAFF user exists (the super admin does not count).
//
// Everything below is a starting point: edit it from the admin panel
// (Clinic Management: Services, Team, Working Hours).
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { randomBytes } from 'node:crypto'

const prisma = new PrismaClient()

// Section values are the DB enum names; the labels patients see are
// DAMEN = Checkups & Prevention, HERREN = Treatments & Restoration,
// KINDER = Kids Dentistry, KOSMETIK = Cosmetic Dentistry.
const SERVICES = [
  { slug: 'dental-checkup', section: 'DAMEN', name: 'كشف وفحص الأسنان', nameEn: 'Dental Checkup & Exam', durationMin: 30, featuredOnHomepage: true,
    description: 'كشف شامل على الأسنان واللثة مع خطة العلاج المناسبة.', descriptionEn: 'A full check of teeth and gums with a recommended treatment plan.' },
  { slug: 'scaling-polishing', section: 'DAMEN', name: 'تنظيف وتلميع الأسنان', nameEn: 'Scaling & Polishing', durationMin: 45, featuredOnHomepage: true,
    description: 'إزالة الجير والتصبغات وتلميع الأسنان.', descriptionEn: 'Removal of tartar and stains, followed by polishing.' },
  { slug: 'dental-filling', section: 'HERREN', name: 'حشو الأسنان', nameEn: 'Dental Filling', durationMin: 45, featuredOnHomepage: false,
    description: 'علاج التسوس وحشو السن بحشوة تجميلية.', descriptionEn: 'Treatment of cavities with a tooth-colored filling.' },
  { slug: 'root-canal', section: 'HERREN', name: 'علاج عصب الأسنان', nameEn: 'Root Canal Treatment', durationMin: 60, featuredOnHomepage: false,
    description: 'علاج العصب وتنظيف قنوات الجذر.', descriptionEn: 'Cleaning and sealing of the root canals to save the tooth.' },
  { slug: 'tooth-extraction', section: 'HERREN', name: 'خلع الأسنان', nameEn: 'Tooth Extraction', durationMin: 30, featuredOnHomepage: false,
    description: 'خلع السن بأمان وبدون ألم.', descriptionEn: 'Safe and comfortable tooth removal.' },
  { slug: 'kids-dentistry', section: 'KINDER', name: 'كشف وعلاج أسنان الأطفال', nameEn: 'Kids Dental Visit', durationMin: 30, featuredOnHomepage: true,
    description: 'كشف ورعاية لأسنان الأطفال في جو مريح.', descriptionEn: 'Gentle checkups and care for children.' },
  { slug: 'teeth-whitening', section: 'KOSMETIK', name: 'تبييض الأسنان', nameEn: 'Teeth Whitening', durationMin: 60, featuredOnHomepage: true,
    description: 'تبييض الأسنان داخل العيادة لابتسامة أفتح.', descriptionEn: 'In-clinic whitening for a brighter smile.' },
  { slug: 'smile-design-consultation', section: 'KOSMETIK', name: 'استشارة تجميل الأسنان', nameEn: 'Smile Design Consultation', durationMin: 30, featuredOnHomepage: false,
    description: 'استشارة لتجميل الأسنان والابتسامة.', descriptionEn: 'A consultation about cosmetic options for your smile.' },
]

// weekday: 0 = Sunday ... 6 = Saturday. Minutes since midnight, clinic time.
// Saturday to Thursday 10:00-20:00, Friday closed.
const HOURS = [0, 1, 2, 3, 4, 5, 6].map(weekday => ({
  weekday,
  openMin: 10 * 60,
  closeMin: 20 * 60,
  isClosed: weekday === 5,
}))

async function main() {
  const email = (process.env.SEED_ADMIN_EMAIL || '').trim().toLowerCase()
  const password = process.env.SEED_ADMIN_PASSWORD || ''
  // No default credentials: a well-known seed password is a security risk.
  if (!email) throw new Error('SEED_ADMIN_EMAIL is required (set it in your .env)')
  if (!password) throw new Error('SEED_ADMIN_PASSWORD is required (set a strong value in your .env)')
  if (password.length < 8) throw new Error('SEED_ADMIN_PASSWORD must be at least 8 characters')

  await prisma.adminUser.upsert({
    where: { email },
    // role was left at the column default (STAFF) by an earlier seed run: fix it.
    update: { role: 'ADMIN' },
    create: {
      email,
      name: 'Super Admin',
      role: 'ADMIN',
      passwordHash: await bcrypt.hash(password, 10),
      isSuper: true,
      isActive: true,
    },
  })
  console.log(`Super admin ready: ${email}`)

  if (!(await prisma.siteSettings.findFirst())) {
    await prisma.siteSettings.create({
      data: {
        singleton: true,
        siteNameAr: 'عيادات سوريسو',
        siteNameEn: 'Sorriso Dental Clinics',
        taglineAr: 'ابتسامة صحية تبدأ من هنا',
        taglineEn: 'Healthy smiles start here',
        contactPhone1: '',
        contactWhatsapp: '',
        contactEmail: '',
        bannerTextAr: '',
        bannerTextEn: '',
        bannerButtonTextAr: '',
        bannerButtonTextEn: '',
        bannerButtonUrl: '/services',
        timezone: 'Africa/Cairo',
      },
    })
    console.log('Created site settings (timezone Africa/Cairo)')
  }

  if ((await prisma.service.count()) === 0) {
    for (let i = 0; i < SERVICES.length; i++) {
      await prisma.service.create({
        data: { ...SERVICES[i], sortOrder: i + 1, needsDurationReview: false, isActive: true },
      })
    }
    console.log(`Created ${SERVICES.length} starter services`)
  }

  if ((await prisma.workingHours.count()) === 0) {
    await prisma.workingHours.createMany({ data: HOURS })
    console.log('Created opening hours (Sat-Thu 10:00-20:00, Friday closed)')
  }

  if ((await prisma.adminUser.count({ where: { role: 'STAFF', isSuper: false } })) === 0) {
    // Nobody knows this password. Online booking only needs the STAFF user to
    // exist; to let the dentist log in, set a password from the admin Users page.
    const staff = await prisma.adminUser.create({
      data: {
        email: 'dentist@sorriso.invalid',
        name: 'Sorriso Dentist',
        title: 'Dentist',
        role: 'STAFF',
        isActive: true,
        passwordHash: await bcrypt.hash(randomBytes(24).toString('hex'), 10),
      },
    })
    await prisma.staffProfile.create({
      data: { userId: staff.id, displayName: 'Sorriso Dentist', isBookable: true, sortOrder: 1 },
    })
    // No StaffService / StaffSchedule rows: the dentist offers every service and
    // follows the clinic opening hours.
    console.log('Created bookable STAFF user dentist@sorriso.invalid (rename it in the admin)')
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
