-- Public URL slug for each service (e.g. /booking/dental-checkup).
ALTER TABLE "Service" ADD COLUMN "slug" TEXT;
UPDATE "Service" SET "slug" = "id" WHERE "slug" IS NULL;
ALTER TABLE "Service" ALTER COLUMN "slug" SET NOT NULL;
CREATE UNIQUE INDEX "Service_slug_key" ON "Service"("slug");
