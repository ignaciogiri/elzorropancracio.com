-- CreateTable
CREATE TABLE "dialogue" (
    "id" TEXT NOT NULL,
    "kind" VARCHAR(8) NOT NULL,
    "province_code" SMALLINT NOT NULL,
    "ask" VARCHAR(200) NOT NULL DEFAULT '',
    "answer" VARCHAR(400) NOT NULL,
    "position" SMALLINT NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "dialogue_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "dialogue_province_code_kind_idx" ON "dialogue"("province_code", "kind");
