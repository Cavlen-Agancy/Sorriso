-- AlterTable
ALTER TABLE "SiteSettings" ADD COLUMN     "heroVideoPath" TEXT,
ADD COLUMN     "heroVideoPosterPath" TEXT;

-- CreateTable
CREATE TABLE "HomeReel" (
    "id" TEXT NOT NULL,
    "videoPath" TEXT NOT NULL,
    "posterPath" TEXT,
    "titleAr" TEXT,
    "titleEn" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "HomeReel_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "HomeReel_isActive_sortOrder_idx" ON "HomeReel"("isActive", "sortOrder");
