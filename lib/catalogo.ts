import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { lineas as respaldo, type Variantes } from "@/content/site";
import { db } from "./db";

// Lo que ve la landing: solo productos activos, sin precios ni costos.
export type ProductoPublico = {
  id: string;
  nombre: string;
  descripcion: string;
  descripcionLarga?: string;
  // Texto y foto propios de cada variante (por nombre). Solo las que tienen alguno.
  detallesVariantes?: Record<string, { descripcionLarga?: string; fotoUrl?: string }>;
  variantes?: Variantes;
  lineaId: string;
  // Foto subida desde el panel; sin ella se usa la de content/fotos.
  fotoUrl?: string;
};
export type LineaPublica = { id: string; nombre: string; bajada: string; productos: ProductoPublico[] };

export const TAG_CATALOGO = "catalogo";

export const urlFotoVariante = (id: string, actualizada: Date) => `/fotos/variantes/${id}?v=${actualizada.getTime()}`;

export const urlFoto = (id: string, actualizada: Date) => `/fotos/${id}?v=${actualizada.getTime()}`;

async function leer(): Promise<LineaPublica[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG_CATALOGO);
  const lineas = await db.linea.findMany({
    orderBy: { orden: "asc" },
    include: {
      productos: {
        where: { activo: true },
        orderBy: { orden: "asc" },
        include: {
          variantes: { orderBy: { orden: "asc" }, include: { foto: { select: { actualizada: true } } } },
          foto: { select: { actualizada: true } },
        },
      },
    },
  });
  return lineas
    .filter((l) => l.productos.length > 0)
    .map((l) => ({
      id: l.id,
      nombre: l.nombre,
      bajada: l.bajada,
      productos: l.productos.map((p) => ({
        id: p.id,
        nombre: p.nombre,
        descripcion: p.descripcion,
        ...(p.descripcionLarga ? { descripcionLarga: p.descripcionLarga } : {}),
        ...(p.variantes.some((v) => v.descripcionLarga || v.foto)
          ? {
              detallesVariantes: Object.fromEntries(
                p.variantes
                  .filter((v) => v.descripcionLarga || v.foto)
                  .map((v) => [v.nombre, { ...(v.descripcionLarga ? { descripcionLarga: v.descripcionLarga } : {}), ...(v.foto ? { fotoUrl: urlFotoVariante(v.id, v.foto.actualizada) } : {}) }]),
              ),
            }
          : {}),
        lineaId: l.id,
        ...(p.foto ? { fotoUrl: urlFoto(p.id, p.foto.actualizada) } : {}),
        ...(p.varianteTitulo ? { variantes: { titulo: p.varianteTitulo, opciones: p.variantes.map((v) => v.nombre) } } : {}),
      })),
    }));
}

// shortcut: si la base de datos falla, la landing usa el catálogo de content/site.ts (puede estar desactualizado); quitarlo si se prefiere mostrar el error.
export async function catalogoPublico(): Promise<LineaPublica[]> {
  try {
    return await leer();
  } catch (e) {
    console.error("No se pudo leer el catálogo de la base de datos; se usa el respaldo.", e);
    return respaldo.map((l) => ({
      id: l.id,
      nombre: l.nombre,
      bajada: l.bajada,
      productos: l.productos.filter((p) => p.activo).map((p) => ({ id: p.id, nombre: p.nombre, descripcion: p.descripcion, lineaId: l.id, variantes: p.variantes })),
    }));
  }
}

export const productosDe = (lineas: LineaPublica[]) => lineas.flatMap((l) => l.productos);
