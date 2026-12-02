-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "clues" (
    "id" TEXT NOT NULL,
    "province_code" SMALLINT NOT NULL,
    "text" VARCHAR(200) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "clues_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "clues_province_code_idx" ON "clues"("province_code");

