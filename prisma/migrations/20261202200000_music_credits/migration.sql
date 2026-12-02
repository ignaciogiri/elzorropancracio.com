-- Genre and attribution for each song (folk recordings under Creative Commons).
ALTER TABLE "music_tracks" ADD COLUMN "genre" VARCHAR(60);
ALTER TABLE "music_tracks" ADD COLUMN "credit" VARCHAR(400);
ALTER TABLE "music_tracks" ADD COLUMN "source_url" VARCHAR(600);
