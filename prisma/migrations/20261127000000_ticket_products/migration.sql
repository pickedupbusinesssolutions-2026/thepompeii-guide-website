-- CreateEnum
CREATE TYPE "TicketCategory" AS ENUM ('ENTRY_TICKET', 'SKIP_THE_LINE', 'GUIDED_TOUR', 'PRIVATE_TOUR', 'COMBO_TOUR', 'DAY_TRIP');

-- CreateEnum
CREATE TYPE "TicketBadge" AS ENUM ('EDITORS_PICK', 'MOST_POPULAR', 'BEST_SELLER', 'TOP_RATED', 'BEST_VALUE', 'SKIP_THE_LINE', 'EARLY_ACCESS', 'PRIVATE_TOUR', 'COMBO_TICKET', 'FAMILY_FRIENDLY', 'NEW');

-- CreateTable
CREATE TABLE "TicketProduct" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "subtitle" TEXT,
    "shortDescription" TEXT NOT NULL,
    "description" TEXT,
    "imageUrl" TEXT,
    "imageAlt" TEXT,
    "categories" "TicketCategory"[],
    "badge" "TicketBadge",
    "rating" DOUBLE PRECISION,
    "reviewCount" INTEGER,
    "ratingSource" TEXT,
    "priceFrom" DOUBLE PRECISION,
    "currency" TEXT DEFAULT 'EUR',
    "priceUnit" TEXT,
    "priceNote" TEXT,
    "duration" TEXT,
    "cancellation" TEXT,
    "mobileVoucher" BOOLEAN NOT NULL DEFAULT false,
    "groupSize" TEXT,
    "entryType" TEXT,
    "guide" TEXT,
    "bestFor" TEXT,
    "languages" TEXT,
    "inclusions" JSONB,
    "provider" TEXT,
    "externalId" TEXT,
    "affiliateUrl" TEXT,
    "ctaLabel" TEXT,
    "articlePath" TEXT,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "clicks" INTEGER NOT NULL DEFAULT 0,
    "lastVerifiedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TicketProduct_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TicketProduct_slug_key" ON "TicketProduct"("slug");

-- CreateIndex
CREATE INDEX "TicketProduct_published_displayOrder_idx" ON "TicketProduct"("published", "displayOrder");

