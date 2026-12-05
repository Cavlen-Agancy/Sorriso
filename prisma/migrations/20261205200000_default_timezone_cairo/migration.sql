-- Column default only: new SiteSettings rows use the clinic timezone.
-- Existing rows are not changed (production currently has none).
ALTER TABLE "SiteSettings" ALTER COLUMN "timezone" SET DEFAULT 'Africa/Cairo';
