-- Verification of tracking integrations by a real test event.
ALTER TABLE "TrackingIntegration"
  ADD COLUMN IF NOT EXISTS "verifiedAt" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "verifiedEvent" TEXT,
  ADD COLUMN IF NOT EXISTS "verifiedConfig" TEXT,
  ADD COLUMN IF NOT EXISTS "verifyRequestedAt" TIMESTAMP(3);

CREATE TABLE IF NOT EXISTS "TrackingVerification" (
  "id" TEXT NOT NULL,
  "provider" "TrackingProvider" NOT NULL,
  "token" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "consumedAt" TIMESTAMP(3),
  "event" TEXT,
  "userAgent" TEXT,
  "ip" TEXT,
  CONSTRAINT "TrackingVerification_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "TrackingVerification_token_key" ON "TrackingVerification"("token");
