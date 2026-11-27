-- CreateEnum
CREATE TYPE "ArticleImageRole" AS ENUM ('FEATURED', 'INLINE', 'GALLERY');

-- CreateEnum
CREATE TYPE "ImageSource" AS ENUM ('PHOTO', 'LICENSED', 'AI_GENERATED');

-- CreateEnum
CREATE TYPE "ImageShape" AS ENUM ('WIDE', 'LANDSCAPE', 'PORTRAIT', 'SQUARE');

-- CreateTable
CREATE TABLE "ArticleImage" (
    "id" TEXT NOT NULL,
    "articleId" TEXT NOT NULL,
    "role" "ArticleImageRole" NOT NULL DEFAULT 'INLINE',
    "position" INTEGER NOT NULL DEFAULT 0,
    "sectionId" TEXT,
    "subject" TEXT NOT NULL,
    "shape" "ImageShape" NOT NULL DEFAULT 'LANDSCAPE',
    "brief" TEXT,
    "url" TEXT,
    "width" INTEGER,
    "height" INTEGER,
    "alt" TEXT NOT NULL DEFAULT '',
    "caption" TEXT,
    "credit" TEXT,
    "source" "ImageSource" NOT NULL DEFAULT 'PHOTO',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ArticleImage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ArticleImage_articleId_position_idx" ON "ArticleImage"("articleId", "position");

-- AddForeignKey
ALTER TABLE "ArticleImage" ADD CONSTRAINT "ArticleImage_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "Article"("id") ON DELETE CASCADE ON UPDATE CASCADE;

