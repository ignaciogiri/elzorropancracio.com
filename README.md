# El Zorro Pancracio

Juego educacional sobre las provincias argentinas.

Por Ignacio Giri ([@nacho](http://twitter.com/nacho)) & Juan Marquez ([@profejuanse](http://twitter.com/profejuanse))

> **En desarrollo.** Esta es una reescritura en Next.js del juego original de 2011 (que está en [`legacy/`](legacy/README.md)). La interfaz del juego todavía no está terminada: por ahora `/` es una página provisoria.

## Cómo se juega

1. Escribí tu nombre y elegí nene o nena.
2. El guardaparques te cuenta en qué provincia vieron por última vez a Pancracio.
3. Seguí su rastro por 8 provincias usando las pistas del animal típico de cada una.
4. Si elegís una provincia equivocada, se cuenta como error y volvés a la última provincia correcta.
5. En la octava provincia encontrás a Pancracio.

Cada provincia tiene al menos una pista y el juego elige una al azar.

## Desarrollo

Requiere [Bun](https://bun.sh) y acceso al proyecto de Neon.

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

### Base de datos

Las pistas se guardan en Neon Postgres (proyecto `pancracio`, rama `production`). El acceso es con Prisma 7 y `@prisma/adapter-pg` sobre un pool de `pg` (`lib/db.ts`).

- Esquema: `prisma/schema.prisma`
- Migraciones: `prisma/migrations/`
- Cargar las 24 pistas originales de 2011: `bunx prisma db seed`

### Administración

En `/admin` se pueden agregar y borrar pistas, con login por contraseña. No se puede dejar a una provincia sin pistas.

### Tests

Los tests end-to-end usan Playwright contra la versión de producción en el puerto 3100, así que primero hay que compilar:

```bash
bun run build
bunx playwright test
```

## Stack

- [Next.js](https://nextjs.org) 16 (App Router), React 19, TypeScript
- Tailwind CSS v4, Base UI y shadcn
- three.js con `@react-three/fiber` y `@react-three/drei` para el mapa 3D de las provincias
- GSAP y Lenis para las animaciones
- Zustand para el estado del juego
- Web Audio API para la música y los efectos de sonido
- Neon Postgres + Prisma para las pistas
- oxlint y oxfmt para lint y formato

Las formas de las provincias vienen de [Natural Earth](https://www.naturalearthdata.com) (admin-1, dominio público), simplificadas en `features/province/province-shapes.json`. Las Islas Malvinas están incluidas en Tierra del Fuego.

## Estructura

- `app/`: rutas de Next.js (el juego en `/` y el admin en `/admin`)
- `features/`: el código de cada parte del juego (`game`, `map`, `province`, `clue`, `audio`, `admin`)
- `features/province/province-data.ts`: datos fijos de provincias, animales y epígrafes de las fotos
- `components/`: componentes compartidos de interfaz
- `lib/`: conexión a la base y utilidades
- `prisma/`: esquema, migraciones y datos iniciales
- `e2e/`: tests de Playwright
- `public/img/`: imágenes (animales, provincias, personajes)
- `legacy/`: la versión original en PHP/MySQL de 2011
