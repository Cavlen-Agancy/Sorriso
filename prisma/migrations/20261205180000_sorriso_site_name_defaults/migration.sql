-- Column defaults only: new SiteSettings rows say Sorriso, not the El-Amir defaults.
-- Existing rows are not changed.
ALTER TABLE "SiteSettings" ALTER COLUMN "siteNameAr" SET DEFAULT 'عيادات سوريسو';
ALTER TABLE "SiteSettings" ALTER COLUMN "siteNameEn" SET DEFAULT 'Sorriso Dental Clinics';
