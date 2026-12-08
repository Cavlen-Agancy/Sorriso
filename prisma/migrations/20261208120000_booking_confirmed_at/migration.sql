-- Reception confirmation stamp for a booking (staff confirms by phone/WhatsApp).
ALTER TABLE "Booking" ADD COLUMN "confirmedAt" TIMESTAMP(3);
ALTER TABLE "Booking" ADD COLUMN "confirmedBy" TEXT;
