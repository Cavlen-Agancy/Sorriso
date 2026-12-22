-- Staff interface language, stored on the user so the choice follows them.
ALTER TABLE "User" ADD COLUMN "locale" TEXT NOT NULL DEFAULT 'ar';
