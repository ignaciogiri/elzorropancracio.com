-- CreateTable
CREATE TABLE "scores" (
    "id" TEXT NOT NULL,
    "name" VARCHAR(24) NOT NULL,
    "avatar" VARCHAR(8) NOT NULL,
    "difficulty" VARCHAR(8) NOT NULL,
    "errors" SMALLINT NOT NULL,
    "ms" INTEGER NOT NULL,
    "route" SMALLINT[],
    "trail" SMALLINT[],
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "scores_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "scores_difficulty_errors_ms_idx" ON "scores"("difficulty", "errors", "ms");

