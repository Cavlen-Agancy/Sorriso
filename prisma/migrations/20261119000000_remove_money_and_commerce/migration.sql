-- DropForeignKey
ALTER TABLE "Product" DROP CONSTRAINT "Product_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "ProductImage" DROP CONSTRAINT "ProductImage_productId_fkey";

-- DropForeignKey
ALTER TABLE "ProductAttribute" DROP CONSTRAINT "ProductAttribute_productId_fkey";

-- DropForeignKey
ALTER TABLE "ProductSeo" DROP CONSTRAINT "ProductSeo_productId_fkey";

-- DropForeignKey
ALTER TABLE "ProductVideo" DROP CONSTRAINT "ProductVideo_productId_fkey";

-- DropForeignKey
ALTER TABLE "ProductDocument" DROP CONSTRAINT "ProductDocument_productId_fkey";

-- DropForeignKey
ALTER TABLE "BookingRefund" DROP CONSTRAINT "BookingRefund_bookingId_fkey";

-- DropForeignKey
ALTER TABLE "Expense" DROP CONSTRAINT "Expense_categoryId_fkey";

-- DropIndex
DROP INDEX "Booking_providerRef_key";

-- DropIndex
DROP INDEX "Booking_paymentStatus_holdExpiresAt_idx";

-- DropIndex
DROP INDEX "Booking_paymentStatus_idx";

-- DropIndex
DROP INDEX "Booking_holdExpiresAt_idx";

-- AlterTable
ALTER TABLE "Service" DROP COLUMN "priceAbCents";

-- AlterTable
ALTER TABLE "Booking" DROP COLUMN "depositCents",
DROP COLUMN "holdExpiresAt",
DROP COLUMN "needsRefund",
DROP COLUMN "paymentProvider",
DROP COLUMN "paymentStatus",
DROP COLUMN "priceSnapshotCents",
DROP COLUMN "providerPaymentId",
DROP COLUMN "providerRef",
DROP COLUMN "refundStatus",
ALTER COLUMN "locale" SET DEFAULT 'en';

-- AlterTable
ALTER TABLE "NotificationOutbox" ALTER COLUMN "locale" SET DEFAULT 'en';

-- AlterTable
ALTER TABLE "SiteSettings" DROP COLUMN "defaultCurrency",
DROP COLUMN "depositPercent",
DROP COLUMN "holdTtlMin",
DROP COLUMN "manualHoldTtlMin",
DROP COLUMN "paypalClientId",
DROP COLUMN "paypalEnabled",
DROP COLUMN "paypalMode",
DROP COLUMN "paypalSecret",
DROP COLUMN "paypalWebhookId",
DROP COLUMN "productsPerPage",
DROP COLUMN "stripeEnabled",
DROP COLUMN "stripePublishableKey",
DROP COLUMN "stripeSecretKey",
DROP COLUMN "stripeWebhookSecret";

-- DropTable
DROP TABLE "Category";

-- DropTable
DROP TABLE "Product";

-- DropTable
DROP TABLE "ProductImage";

-- DropTable
DROP TABLE "ProductAttribute";

-- DropTable
DROP TABLE "ProductSeo";

-- DropTable
DROP TABLE "ProductVideo";

-- DropTable
DROP TABLE "ProductDocument";

-- DropTable
DROP TABLE "BookingRefund";

-- DropTable
DROP TABLE "ExpenseCategory";

-- DropTable
DROP TABLE "Expense";

