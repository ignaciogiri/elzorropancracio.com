-- CreateTable
CREATE TABLE "voice_clips" (
    "key" CHAR(64) NOT NULL,
    "voice_id" VARCHAR(40) NOT NULL,
    "model_id" VARCHAR(40) NOT NULL,
    "text" VARCHAR(400) NOT NULL,
    "audio" BYTEA NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "voice_clips_pkey" PRIMARY KEY ("key")
);

