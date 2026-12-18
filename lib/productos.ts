// Funciones puras del administrador de productos (con pruebas en productos.test.ts).

// "Algodón de azúcar" -> "algodon-de-azucar". Sirve como id y va en la URL pública.
export function slugificar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

// Pesos chilenos enteros. Vacío = sin precio (null). Acepta "12.500" y "$ 12500"; rechaza decimales y negativos.
export function leerPesos(texto: string): number | null | "invalido" {
  const limpio = texto.replace(/[\s$.]/g, "");
  if (limpio === "") return null;
  if (!/^\d{1,9}$/.test(limpio)) return "invalido";
  return Number(limpio);
}

const clp = new Intl.NumberFormat("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 });
export const pesos = (n: number | null | undefined) => (n == null ? "Sin precio" : clp.format(n));

// Texto que se muestra en la ficha cuando el producto no tiene descripción larga propia.
export const DESCRIPCION_ESTANDAR =
  "Se prepara en el momento, frente a tus invitados. Servicio base de 3 horas, con montaje y desmontaje incluidos. La foto es referencial.";

export const MAX_FOTO = 4 * 1024 * 1024;
export type TipoImagen = "image/jpeg" | "image/png" | "image/webp";

// Se decide por los primeros bytes, no por el nombre ni el tipo que declara el navegador.
export function tipoImagen(b: Uint8Array): TipoImagen | null {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length > 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((x, i) => b[i] === x)) return "image/png";
  const ascii = (desde: number, t: string) => [...t].every((c, i) => b[desde + i] === c.charCodeAt(0));
  if (b.length > 12 && ascii(0, "RIFF") && ascii(8, "WEBP")) return "image/webp";
  return null;
}

// Valor general de movilización para toda comuna que no esté en la lista.
export const COMUNA_GENERAL = "Otra comuna";
