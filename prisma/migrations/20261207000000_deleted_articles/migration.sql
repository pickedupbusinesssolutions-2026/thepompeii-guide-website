CREATE TABLE "DeletedArticle" (
    "path" TEXT NOT NULL,
    "deletedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DeletedArticle_pkey" PRIMARY KEY ("path")
);
