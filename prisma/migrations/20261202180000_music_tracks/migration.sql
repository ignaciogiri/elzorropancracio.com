-- CreateTable
CREATE TABLE "music_tracks" (
    "id" TEXT NOT NULL,
    "title" VARCHAR(120) NOT NULL,
    "pathname" VARCHAR(300) NOT NULL,
    "url" VARCHAR(600) NOT NULL,
    "general" BOOLEAN NOT NULL DEFAULT false,
    "provinces" SMALLINT[],
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "music_tracks_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "music_tracks_pathname_key" ON "music_tracks"("pathname");
