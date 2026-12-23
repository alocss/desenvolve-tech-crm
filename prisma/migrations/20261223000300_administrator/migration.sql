CREATE TABLE "Administrator" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "email" TEXT NOT NULL CHECK ("email" = lower(trim("email"))),
  "passwordHash" TEXT NOT NULL,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "version" INTEGER NOT NULL DEFAULT 1,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX "Administrator_email_key" ON "Administrator" ("email");
ALTER TABLE "Administrator" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE "Administrator" FROM PUBLIC;
