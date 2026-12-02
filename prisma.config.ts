import { defineConfig, env } from 'prisma/config'

// Next loads .env.local by itself; the Prisma CLI does not. On Vercel the
// variables come from the project settings and the file is absent.
try {
  process.loadEnvFile('.env.local')
} catch {
  // No local env file: rely on the environment.
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'bun prisma/seed.ts',
  },
  datasource: {
    // Migrations need a direct connection: PgBouncer's transaction mode on
    // the pooled URL breaks prepared statements and session state.
    url: env('DATABASE_URL_UNPOOLED'),
  },
})
