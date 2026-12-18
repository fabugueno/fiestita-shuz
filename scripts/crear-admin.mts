// Crea un administrador (o genera un enlace nuevo si ya existe) y muestra el enlace para definir su contraseña.
// Sirve para el primer usuario y para recuperar el acceso si nadie puede ingresar.
//   npm run admin:crear -- correo@ejemplo.cl "Nombre Apellido"
// Usa SQL directo (pg) para no depender de Next. Replica el formato de tokens de Better Auth (lib/auth.ts):
// identificador "reset-password:<token>" guardado como SHA-256 en base64url, valor = id del usuario.

import { createHash, randomBytes, randomUUID } from "node:crypto";
import pg from "pg";

const [emailCrudo, ...partesNombre] = process.argv.slice(2);
const email = emailCrudo?.trim().toLowerCase();
const nombre = partesNombre.join(" ").trim();
const { DATABASE_URL, BETTER_AUTH_URL, ADMIN_SLUG } = process.env;

if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error('Uso: npm run admin:crear -- correo@ejemplo.cl "Nombre Apellido"');
  process.exit(1);
}
if (!DATABASE_URL || !BETTER_AUTH_URL || !ADMIN_SLUG || !/^[a-z0-9-]{12,64}$/.test(ADMIN_SLUG)) {
  console.error("Faltan DATABASE_URL, BETTER_AUTH_URL o ADMIN_SLUG válidos en .env (ver .env.example).");
  process.exit(1);
}

const db = new pg.Client({ connectionString: DATABASE_URL });
await db.connect();
try {
  // Prisma guarda fechas en UTC en columnas sin zona horaria: se envían como texto UTC para que pg no use la hora local.
  const utc = (d: Date) => d.toISOString();
  const ahora = new Date();
  const existente = await db.query<{ id: string; name: string }>('SELECT id, name FROM "user" WHERE email = $1', [email]);
  let id = existente.rows[0]?.id;
  if (id) {
    console.log(`Ya existe ${existente.rows[0].name} <${email}>. Se genera un enlace nuevo.`);
  } else {
    if (!nombre) {
      console.error('Para crear un usuario nuevo indica también el nombre: npm run admin:crear -- correo "Nombre"');
      process.exit(1);
    }
    id = randomUUID();
    await db.query(
      'INSERT INTO "user" (id, name, email, "emailVerified", role, banned, "createdAt", "updatedAt") VALUES ($1, $2, $3, false, $4, false, $5, $5)',
      [id, nombre, email, "admin", utc(ahora)],
    );
    await db.query('INSERT INTO auditoria (id, accion, detalle, ip, "createdAt") VALUES ($1, $2, $3, $4, $5)', [
      randomUUID(),
      "usuario_creado",
      `${email} (desde la terminal)`,
      "terminal",
      utc(ahora),
    ]);
    console.log(`Usuario creado: ${nombre} <${email}>.`);
  }

  const token = randomBytes(24).toString("base64url");
  const identificador = createHash("sha256").update(`reset-password:${token}`).digest("base64url");
  await db.query(
    'INSERT INTO verification (id, identifier, value, "expiresAt", "createdAt", "updatedAt") VALUES ($1, $2, $3, $4, $5, $5)',
    [randomUUID(), identificador, id, utc(new Date(ahora.getTime() + 15 * 60_000)), utc(ahora)],
  );
  const url = new URL(`/${ADMIN_SLUG}/restablecer?token=${token}`, BETTER_AUTH_URL);
  console.log(`\nEnlace para definir la contraseña (sirve 15 minutos y una sola vez):\n${url}\n`);
} finally {
  await db.end();
}
