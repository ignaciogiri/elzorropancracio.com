import { getMusicLibrary } from '@/features/music/music-queries'
import { copy } from '@/lib/copy/es-ar'

/** The songs whose license asks for credit: title, genre, authors, source. */
export async function MusicCredits() {
  const tracks = (await getMusicLibrary()).filter((t) => t.credit)
  if (tracks.length === 0) return null
  return (
    <section aria-labelledby="music-credits" className="grid gap-4">
      <h2 id="music-credits" className="type-heading text-2xl text-balance">
        {copy.landing.musicCredits}
      </h2>
      <ul className="grid gap-3 text-sm text-pretty text-muted-foreground">
        {tracks.map((t) => (
          <li key={t.id}>
            <span className="font-medium text-foreground">{t.title}</span>
            {t.genre && ` (${t.genre})`}. {t.credit}
            {t.sourceUrl && (
              <>
                {' '}
                <a href={t.sourceUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-foreground">
                  {copy.landing.musicSource}
                </a>
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
