# El Zorro Pancracio

Juego educacional sobre las provincias argentinas.

Por [Ignacio Giri](https://ignaciogiri.com) y [Juan Marquez](https://juansemarquez.com/).

Se juega en [elzorropancracio.vercel.app](https://elzorropancracio.vercel.app). Es una reescritura en Next.js del juego original de 2011, que está en [`legacy/`](legacy/README.md).

## Cómo se juega

1. Escribí tu nombre, elegí nene o nena y la dificultad: **Fácil** (3 provincias), **Normal** (5) o **Difícil** (8).
2. El guardaparques te cuenta en qué provincia vieron por última vez a Pancracio.
3. Seguí su rastro usando las pistas del animal típico de cada provincia (cada animal habla con su voz).
4. Si elegís una provincia equivocada, se cuenta como error y podés probar en cualquier otra. Si caés en una provincia por la que Pancracio todavía tiene que pasar, no es error: el animal te avisa que va a venir.
5. En la última provincia del rastro encontrás a Pancracio.

Cada provincia tiene seis pistas y el juego elige una al azar. Espacio, Enter o Escape muestran la línea entera y pasan a la siguiente.

Gana el que lo encuentra con menos errores y, si empatan, en menos tiempo. Tu mejor marca de cada dificultad se guarda en el navegador, y el resultado entra en la tabla de posiciones de todos los jugadores.

## Desarrollo

Requiere [Bun](https://bun.sh), acceso al proyecto de Neon y las fuentes con licencia (ver [Fuentes](#fuentes)).

```bash
bun install
neon env pull               # crea .env.local con las variables de entorno
bunx prisma migrate deploy  # solo si hay migraciones nuevas (usa DATABASE_URL_UNPOOLED)
bun dev
```

Abrí [http://localhost:3000](http://localhost:3000). El admin está en [http://localhost:3000/admin](http://localhost:3000/admin) (con `ADMIN_PASSWORD`).

Para compilar y correr la versión de producción (`build` también corre `prisma generate`):

```bash
bun run build
bun start
```

### Variables de entorno

| Variable | Para qué sirve |
| --- | --- |
| `DATABASE_URL` | Conexión con pool, la usa la app |
| `DATABASE_URL_UNPOOLED` | Conexión directa, la usan las migraciones de Prisma |
| `ADMIN_PASSWORD` | Contraseña del panel de administración |
| `ADMIN_SESSION_SECRET` | Secreto para firmar la sesión del admin (32 caracteres o más) |
| `NEXT_PUBLIC_MEDIA_BASE_URL` | De dónde se sirven las fotos, los personajes y los videos (`/media/v1/…`) |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob: sirve las voces y guarda la música subida desde el admin. Sin ella el juego anda, pero mudo |
| `ELEVENLABS_API_KEY` | Opcional: solo para grabar voces (desde el admin o con `bun voices`). El juego reproduce lo ya grabado y nunca graba solo |
| `VOICE_SYNC_SECRET` | Opcional (32+ caracteres): deja que un script o una tarea programada use `/api/admin/voices` y `/api/admin/refresh` sin sesión |
| `REUI_LICENSE_KEY` | Opcional: solo para agregar componentes de ReUI Pro con `bunx shadcn add @reui/…` |

### Base de datos

Las pistas, los diálogos, la música y la tabla de posiciones se guardan en Neon Postgres (proyecto `pancracio`, rama `production`). El acceso es con Prisma 7 y `@prisma/adapter-pg` sobre un pool de `pg` (`lib/db.ts`).

- Esquema: `prisma/schema.prisma`
- Migraciones: `prisma/migrations/`
- Datos iniciales (las 24 pistas de 2011 y los diálogos de `lib/copy/es-ar.ts`): `bunx prisma db seed`

Tablas:

- `clues`: las pistas de cada provincia, cada una con su repregunta del chico («¿… y eso dónde queda?», columna `ask`).
- `dialogue`: lo que dice cada animal, por tipo: `who` (se presenta), `local` (preguntas sobre su provincia), `topic` (preguntas sobre la pista que lleva ahí), y los textos de la Ficha: `fact` (datos curiosos) y `animal` (por qué ese animal es típico de la provincia).
- `music_tracks`: las canciones (en Blob), con su género, sus créditos, de dónde salen y en qué provincias suenan; las `general` suenan en el inicio, el mapa y los vuelos.
- `scores`: un resultado por partida terminada, con nombre, personaje, dificultad, errores, tiempo, el recorrido de Pancracio (`route`) y todas las provincias donde aterrizó el jugador, errores incluidos (`trail`). Antes de guardar un resultado, el servidor lo verifica rejugando el `trail` con las reglas del juego (`features/score/score-rules.ts`).

### Administración

En `/admin`, con login por contraseña:

- **Provincias**: la tabla de las 24 provincias (animal, voz, pistas). Cada provincia tiene sus **Diálogos** (una línea de tiempo con lo que se dice ahí, con sus voces), sus **Pistas** y su **Música**. Al guardar un cambio, sus voces se graban solas con ElevenLabs. No se puede dejar a una provincia sin pistas.
- **Biblioteca musical**: subir canciones (van directo a Blob) y marcar cuáles son generales.
- **Puntajes**: anonimizar o borrar resultados de la tabla.

### Voces, música y archivos

Todo el audio vive en Vercel Blob, bajo `media/v1/audio/`: `voices/<voz>/<hash>.mp3` (una por línea y voz; las versiones anteriores quedan en `takes/`), `calls/` (el sonido de cada animal) y `music/`.

- `bun voices status`: cuántas líneas están grabadas y cuántos créditos faltan.
- `bun voices sync`: graba todo lo que falte. `bun voices redo "<texto>"` regraba una línea; `bun voices prune --yes` borra grabaciones que ya no usa el juego.
- `/api/admin/voices` (GET: estado, POST: graba hasta 30 faltantes) y `/api/admin/refresh` (refresca el contenido cacheado del juego después de cargar datos por script): para un admin con sesión o con `Bearer $VOICE_SYNC_SECRET`.

Scripts de carga en `scripts/` (seguros de correr de nuevo): `add-clues.ts` (las 120 pistas nuevas), `clue-asks.ts`, `seed-ficha.ts` y `add-music.ts` (las canciones de cada provincia, con sus créditos: la colección *Cajita de Música Argentina* del Ministerio de Educación y temas Creative Commons de Panda CD y Jamendo; se listan en `/creditos`).

### Tests

Los tests unitarios corren con Bun:

```bash
bun test
```

Los tests end-to-end usan Playwright contra la versión de producción en el puerto 3100, así que primero hay que compilar:

```bash
bun run build
bunx playwright test
```

### Fuentes

Las fuentes de `app/fonts/` tienen licencia y no están en el repositorio (el repo es público; están en `.gitignore`). Para correr o compilar el juego hay que copiarlas ahí a mano (ver `lib/fonts.ts`):

- `softie.woff2` (títulos)
- `gt-america-standard-{regular,regular-italic,medium,medium-italic,bold}.woff2` (texto)
- `providence-sans-{regular,bold}.woff2` (diálogos)

### Deploy

Producción está en Vercel. Como las fuentes no están en el repositorio, un build disparado por git falla: hay que compilar localmente y subir el resultado.

```bash
vercel build --prod
vercel deploy --prebuilt --prod
```

Antes del build, `vercel pull --yes --environment=production` baja las variables. Si alguna sensible llega vacía o como `[SENSITIVE]` (por ejemplo `DATABASE_URL`), completala en `.vercel/.env.production.local` con el valor de `.env.local`.

## Créditos

- **Juego**: creado en 2011 por [Ignacio Giri](https://ignaciogiri.com) y [Juan Marquez](https://juansemarquez.com/) como juego educativo para aprender las provincias argentinas. Reconstruido en diciembre de 2026 usando solo lenguaje natural y agentes de IA.
- **Fotos**: Wikimedia Commons, cada una con su autor y licencia en [`/creditos`](https://elzorropancracio.vercel.app/creditos) (`features/province/province-credits.ts`).
- **Música de las provincias** (también en `/creditos`, guardada en `music_tracks.credit`):
  - Colección *Cajita de Música Argentina*, Ministerio de Educación de la Nación (educ.ar), coordinada por Juan Falú, CC BY-NC-SA: huayno, cuecas, zamba, vidala, chacareras, tonada, milonga y huella, con sus autores.
  - Rubén Ferrero, «Nuestro Tango» y «Pampa» (Panda CD, CC BY-SA 3.0).
  - Guarda el Hilo, «Protosuario chamamé» (Panda CD, CC BY-NC-SA 2.0).
  - Tortuga de Mar, «Como un pájaro (versión litoraleña)» (Jamendo, CC BY 3.0).
- **Voces y sonidos de los animales**: ElevenLabs (voces de la Voice Library y Sound Effects).
- **Formas de las provincias**: [Natural Earth](https://www.naturalearthdata.com), dominio público.
- **Fuentes**: Softie (OH no Type Co.), GT America (Grilli Type) y FF Providence Sans (FontFont), con licencia.

Como el juego es gratuito, educativo y sin fines comerciales, se pueden usar las obras con licencia NC (no comercial), siempre citando a sus autores.

## Stack

- [Next.js](https://nextjs.org) 16 (App Router), React 19, TypeScript
- Tailwind CSS v4, Base UI, shadcn y ReUI (el admin)
- three.js con `@react-three/fiber` y `@react-three/drei` para el mapa 3D de las provincias
- GSAP y Lenis para las animaciones
- Zustand para el estado del juego
- Web Audio API para la música, los efectos y las voces (precargadas para que el subtítulo vaya con la voz); ElevenLabs para grabarlas
- Neon Postgres + Prisma para las pistas, los diálogos, la música y la tabla de posiciones; Vercel Blob para el audio
- oxlint y oxfmt para lint y formato

Las formas de las provincias vienen de [Natural Earth](https://www.naturalearthdata.com) (admin-1, dominio público), simplificadas en `features/province/province-shapes.json`. Las Islas Malvinas están incluidas en Tierra del Fuego.

## Estructura

- `app/`: rutas de Next.js (el juego en `/`, los créditos en `/creditos`, el admin en `/admin`, la API de voces en `/api/voice` y la del admin en `/api/admin/…`)
- `features/`: el código de cada parte del juego (`game`, `map`, `province`, `clue`, `dialogue`, `music`, `score`, `scene`, `characters`, `audio`, `admin`)
- `features/province/province-data.ts`: datos fijos de provincias, animales y epígrafes de las fotos
- `features/score/`: tabla de posiciones y verificación de resultados
- `components/`: componentes compartidos de interfaz
- `lib/`: conexión a la base, textos (`lib/copy/es-ar.ts`) y utilidades
- `prisma/`: esquema, migraciones y datos iniciales
- `scripts/`: voces (`bun voices`) y carga de datos
- `e2e/`: tests de Playwright
- `legacy/`: la versión original en PHP/MySQL de 2011
