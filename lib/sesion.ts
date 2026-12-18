import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";
import { db } from "./db";
import { rutaPanel } from "./rutas";
import { estadoSesion } from "./seguridad";

// Capa de acceso a datos: toda página y acción del panel verifica la sesión aquí, en el servidor.

export async function ipActual() {
  const h = await headers();
  return (
    h.get("cf-connecting-ip") ?? h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "desconocida"
  );
}

export async function registrar(accion: string, datos: { userId?: string; detalle?: string } = {}) {
  await db.auditoria.create({ data: { accion, ip: await ipActual(), ...datos } });
}

export type Usuario = { id: string; nombre: string; email: string; sesionId: string };

export async function usuarioActual(): Promise<Usuario | null> {
  const s = await auth.api.getSession({ headers: await headers() });
  if (!s) return null;
  const estado = estadoSesion(s.session.createdAt, s.session.updatedAt, new Date());
  if (estado === "vencida" || s.user.banned) {
    await db.session.deleteMany({ where: { id: s.session.id } });
    return null;
  }
  if (estado === "renovar") await db.session.update({ where: { id: s.session.id }, data: { updatedAt: new Date() } });
  return { id: s.user.id, nombre: s.user.name, email: s.user.email, sesionId: s.session.id };
}

export async function exigirUsuario(): Promise<Usuario> {
  const u = await usuarioActual();
  if (!u) redirect(rutaPanel("/ingresar"));
  return u;
}
