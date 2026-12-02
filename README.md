# El Zorro Pancracio

Juego educacional sobre las provincias argentinas.

Por Ignacio Giri ([@nacho](http://twitter.com/nacho)) & Juan Marquez ([@profejuanse](http://twitter.com/profejuanse))

Se juega en [elzorropancracio.vercel.app](https://elzorropancracio.vercel.app). Es una reescritura en Next.js del juego original de 2011, que está en [`legacy/`](legacy/README.md).

## Cómo se juega

1. Escribí tu nombre, elegí nene o nena y la dificultad: **Fácil** (3 provincias), **Normal** (5) o **Difícil** (8).
2. El guardaparques te cuenta en qué provincia vieron por última vez a Pancracio.
3. Seguí su rastro usando las pistas del animal típico de cada provincia.
4. Si elegís una provincia equivocada, se cuenta como error y volvés a la última provincia correcta.
5. En la última provincia del rastro encontrás a Pancracio.

Cada provincia tiene al menos una pista y el juego elige una al azar.

Gana el que lo encuentra con menos errores y, si empatan, en menos tiempo. Tu mejor marca de cada dificultad se guarda en el navegador, y el resultado entra en la tabla de posiciones de todos los jugadores.

## Desarrollo

Requiere [Bun](https://bun.sh), acceso al proyecto de Neon y las fuentes con licencia (ver [Fuentes](#fuentes)).

```bash
bun install
neon env pull   # crea .env.local con las variables de entorno
bun dev
```

Abrí [http://localhost:3000](http://localhost:3000).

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
| `ELEVENLABS_API_KEY` | Opcional: genera las voces de los diálogos con ElevenLabs |
| `BLOB_READ_WRITE_TOKEN` | Opcional: guarda las voces generadas en Vercel Blob (hacen falta las dos para tener voces) |

### Base de datos

Las pistas y la tabla de posiciones se guardan en Neon Postgres (proyecto `pancracio`, rama `production`). El acceso es con Prisma 7 y `@prisma/adapter-pg` sobre un pool de `pg` (`lib/db.ts`).

- Esquema: `prisma/schema.prisma`
- Migraciones: `prisma/migrations/`
- Cargar las 24 pistas originales de 2011: `bunx prisma db seed`

Tablas:

- `clues`: las pistas de cada provincia.
- `scores`: un resultado por partida terminada, con nombre, personaje, dificultad, errores, tiempo, el recorrido de Pancracio (`route`) y todas las provincias donde aterrizó el jugador, errores incluidos (`trail`). Antes de guardar un resultado, el servidor lo verifica rejugando el `trail` con las reglas del juego (`features/score/score-rules.ts`).

### Administración

En `/admin` se pueden agregar y borrar pistas, con login por contraseña. No se puede dejar a una provincia sin pistas.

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

Las fuentes de `app/fonts/` tienen licencia y no están en el repositorio (el repo es público; están en `.gitignore`). Para correr o compilar el juego hay que copiarlas ahí a mano.

### Deploy

Producción está en Vercel. Como las fuentes no están en el repositorio, un build disparado por git falla: hay que compilar localmente y subir el resultado.

```bash
vercel build --prod
vercel deploy --prebuilt --prod
```

`vercel pull` baja las variables sensibles como `[SENSITIVE]`, así que para el build hay que completar `DATABASE_URL` con el valor de `.env.local`.

## Stack

- [Next.js](https://nextjs.org) 16 (App Router), React 19, TypeScript
- Tailwind CSS v4, Base UI y shadcn
- three.js con `@react-three/fiber` y `@react-three/drei` para el mapa 3D de las provincias
- GSAP y Lenis para las animaciones
- Zustand para el estado del juego
- Web Audio API para la música y los efectos de sonido; ElevenLabs para las voces
- Neon Postgres + Prisma para las pistas y la tabla de posiciones
- oxlint y oxfmt para lint y formato

Las formas de las provincias vienen de [Natural Earth](https://www.naturalearthdata.com) (admin-1, dominio público), simplificadas en `features/province/province-shapes.json`. Las Islas Malvinas están incluidas en Tierra del Fuego.

## Estructura

- `app/`: rutas de Next.js (el juego en `/`, el admin en `/admin` y la API de voces en `/api/voice`)
- `features/`: el código de cada parte del juego (`game`, `map`, `province`, `clue`, `score`, `scene`, `characters`, `audio`, `admin`)
- `features/province/province-data.ts`: datos fijos de provincias, animales y epígrafes de las fotos
- `features/score/`: tabla de posiciones y verificación de resultados
- `components/`: componentes compartidos de interfaz
- `lib/`: conexión a la base, textos (`lib/copy/es-ar.ts`) y utilidades
- `prisma/`: esquema, migraciones y datos iniciales
- `e2e/`: tests de Playwright
- `legacy/`: la versión original en PHP/MySQL de 2011
