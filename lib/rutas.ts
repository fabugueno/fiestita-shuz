import "server-only";
import { slugValido } from "./seguridad";

const slug = process.env.ADMIN_SLUG;
if (!slugValido(slug)) {
  throw new Error("ADMIN_SLUG falta o no es válido (12 a 64 caracteres: minúsculas, números y guiones). Ver .env.example.");
}

// Ruta pública del panel: /<ADMIN_SLUG>/... El proxy la reescribe a /admin/..., que no es accesible directo.
export function rutaPanel(p = "") {
  return `/${slug}${p}`;
}

export function urlAbsoluta(p: string) {
  return new URL(p, process.env.BETTER_AUTH_URL).toString();
}
