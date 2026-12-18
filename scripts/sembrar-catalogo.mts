// Copia el catálogo inicial de content/site.ts a la base de datos. Solo agrega lo que falta: nunca pisa lo editado en el panel.
//   npm run catalogo:sembrar
import pg from "pg";
import { lineas } from "../content/site.ts";

const { DATABASE_URL } = process.env;
if (!DATABASE_URL) {
  console.error("Falta DATABASE_URL en .env.");
  process.exit(1);
}

const db = new pg.Client({ connectionString: DATABASE_URL });
await db.connect();
try {
  await db.query("BEGIN");
  const ahora = new Date().toISOString();
  let nuevos = 0;
  for (const [i, l] of lineas.entries()) {
    await db.query('INSERT INTO linea (id, nombre, bajada, orden) VALUES ($1, $2, $3, $4) ON CONFLICT (id) DO NOTHING', [
      l.id,
      l.nombre,
      l.bajada,
      i,
    ]);
    for (const [j, p] of l.productos.entries()) {
      const r = await db.query(
        `INSERT INTO producto (id, "lineaId", nombre, descripcion, activo, orden, "varianteTitulo", "updatedAt")
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) ON CONFLICT (id) DO NOTHING`,
        [p.id, l.id, p.nombre, p.descripcion, p.activo, j, p.variantes?.titulo ?? null, ahora],
      );
      if (!r.rowCount) continue; // ya existía: no se tocan sus variantes
      nuevos++;
      for (const [k, nombre] of (p.variantes?.opciones ?? []).entries()) {
        await db.query("INSERT INTO variante (id, \"productoId\", nombre, orden) VALUES ($1, $2, $3, $4)", [
          crypto.randomUUID(),
          p.id,
          nombre,
          k,
        ]);
      }
    }
  }
  await db.query("COMMIT");
  console.log(nuevos ? `Catálogo sembrado: ${nuevos} productos nuevos.` : "El catálogo ya estaba en la base de datos.");
} catch (e) {
  await db.query("ROLLBACK");
  throw e;
} finally {
  await db.end();
}
