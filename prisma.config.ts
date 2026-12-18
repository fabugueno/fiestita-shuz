import { defineConfig } from "prisma/config";

// Prisma 7 no lee .env solo; Node lo carga sin dependencias extra. En producción las variables vienen del hosting.
try {
  process.loadEnvFile();
} catch {}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: process.env.DATABASE_URL },
});
