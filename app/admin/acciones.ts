"use server";

import { APIError } from "better-auth/api";
import { refresh } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth, tomarEnlace } from "@/lib/auth";
import { db } from "@/lib/db";
import { rutaPanel } from "@/lib/rutas";
import { esperaRestante, problemaContrasena, VENTANA_IP } from "@/lib/seguridad";
import { exigirUsuario, ipActual, registrar } from "@/lib/sesion";

export type Estado = { error?: string; ok?: string; enlace?: string } | undefined;

const correo = z.email().max(254).transform((s) => s.trim().toLowerCase());
const clave = z.string().max(128);
const MSJ_INGRESO = "Correo o contraseña incorrectos.";

function mensajeApi(e: unknown, porDefecto: string) {
  return e instanceof APIError && e.message ? e.message : porDefecto;
}

// ---------- Acceso ----------

export async function ingresar(_: Estado, fd: FormData): Promise<Estado> {
  const datos = z.object({ email: correo, clave }).safeParse({ email: fd.get("email"), clave: fd.get("clave") });
  if (!datos.success) return { error: MSJ_INGRESO };
  const { email } = datos.data;
  const ip = await ipActual();
  const ahora = new Date();

  // Se cuenta por correo escrito, exista o no la cuenta: así el bloqueo no revela qué correos existen.
  const [cuenta, fallosIp] = await Promise.all([
    db.intentoIngreso.findMany({ where: { email }, orderBy: { createdAt: "desc" }, take: 25 }),
    db.intentoIngreso.findMany({
      where: { ip, exitoso: false, createdAt: { gte: new Date(ahora.getTime() - VENTANA_IP) } },
      select: { createdAt: true },
    }),
  ]);
  const espera = esperaRestante(cuenta, fallosIp.map((f) => f.createdAt), ahora);
  if (espera > 0) {
    await registrar("ingreso_bloqueado", { detalle: email });
    return { error: `Demasiados intentos. Espera ${Math.ceil(espera / 60_000)} min e intenta de nuevo.` };
  }

  let userId: string;
  try {
    const r = await auth.api.signInEmail({
      body: { email, password: datos.data.clave, rememberMe: false },
      headers: await headers(),
    });
    userId = r.user.id;
  } catch {
    await db.intentoIngreso.create({ data: { email, ip, exitoso: false } });
    await registrar("ingreso_fallido", { detalle: email });
    return { error: MSJ_INGRESO };
  }
  await db.intentoIngreso.create({ data: { email, ip, exitoso: true } });
  await registrar("ingreso", { userId });
  redirect(rutaPanel("/"));
}

export async function salir() {
  const u = await exigirUsuario();
  await auth.api.signOut({ headers: await headers() });
  await registrar("salida", { userId: u.id });
  redirect(rutaPanel("/ingresar"));
}

export async function recuperar(_: Estado, fd: FormData): Promise<Estado> {
  const generico = {
    ok: "Si el correo pertenece a un usuario del panel, se generó un enlace válido por 15 minutos. Mientras no haya correo configurado, pídeselo a otro administrador.",
  };
  const datos = correo.safeParse(fd.get("email"));
  if (!datos.success) return { error: "Escribe un correo válido." };
  const ip = await ipActual();
  const recientes = await db.auditoria.count({
    where: { accion: "recuperar_solicitado", ip, createdAt: { gte: new Date(Date.now() - VENTANA_IP) } },
  });
  if (recientes >= 5) return generico;
  await registrar("recuperar_solicitado", { detalle: datos.data });
  try {
    await auth.api.requestPasswordReset({ body: { email: datos.data } });
  } catch {}
  tomarEnlace(datos.data); // sin correo, el enlace solo queda en la consola del servidor (desarrollo)
  return generico;
}

export async function restablecer(_: Estado, fd: FormData): Promise<Estado> {
  const token = String(fd.get("token") ?? "");
  const nueva = String(fd.get("nueva") ?? "");
  if (nueva !== String(fd.get("repetir") ?? "")) return { error: "Las contraseñas no coinciden." };
  const problema = problemaContrasena(nueva);
  if (problema) return { error: problema };
  try {
    await auth.api.resetPassword({ body: { token, newPassword: nueva } });
  } catch (e) {
    return { error: mensajeApi(e, "El enlace no es válido o ya venció. Pide uno nuevo.") };
  }
  await registrar("contrasena_restablecida");
  redirect(rutaPanel("/ingresar?listo=1"));
}

export async function cambiarContrasena(_: Estado, fd: FormData): Promise<Estado> {
  const u = await exigirUsuario();
  const nueva = String(fd.get("nueva") ?? "");
  if (nueva !== String(fd.get("repetir") ?? "")) return { error: "Las contraseñas nuevas no coinciden." };
  const problema = problemaContrasena(nueva, { email: u.email, nombre: u.nombre });
  if (problema) return { error: problema };
  try {
    await auth.api.changePassword({
      body: { currentPassword: String(fd.get("actual") ?? ""), newPassword: nueva, revokeOtherSessions: true },
      headers: await headers(),
    });
  } catch (e) {
    return { error: mensajeApi(e, "La contraseña actual no es correcta.") };
  }
  await registrar("contrasena_cambiada", { userId: u.id });
  return { ok: "Contraseña cambiada. Se cerraron tus otras sesiones." };
}

// ---------- Usuarios ----------

async function enlaceContrasena(email: string) {
  await auth.api.requestPasswordReset({ body: { email } });
  return tomarEnlace(email);
}

export async function crearUsuario(_: Estado, fd: FormData): Promise<Estado> {
  const u = await exigirUsuario();
  const datos = z
    .object({ nombre: z.string().trim().min(2, "Escribe el nombre.").max(80), email: correo })
    .safeParse({ nombre: fd.get("nombre"), email: fd.get("email") });
  if (!datos.success) return { error: datos.error.issues[0]?.message ?? "Revisa los datos." };
  try {
    // Sin contraseña: la persona la define con el enlace. Así nadie más la conoce.
    await auth.api.createUser({
      body: { email: datos.data.email, name: datos.data.nombre, role: "admin" },
      headers: await headers(),
    });
  } catch (e) {
    return { error: mensajeApi(e, "No se pudo crear el usuario. ¿Ya existe ese correo?") };
  }
  await registrar("usuario_creado", { userId: u.id, detalle: datos.data.email });
  const enlace = await enlaceContrasena(datos.data.email);
  refresh();
  return {
    ok: `Usuario creado. Envíale este enlace a ${datos.data.nombre} por un canal privado; sirve 15 minutos y una sola vez:`,
    enlace,
  };
}

async function usuarioObjetivo(fd: FormData) {
  const u = await exigirUsuario();
  const id = String(fd.get("id") ?? "");
  const objetivo = await db.user.findUnique({ where: { id } });
  if (!objetivo) throw new Error("Usuario no encontrado");
  return { u, objetivo };
}

export async function generarEnlace(_: Estado, fd: FormData): Promise<Estado> {
  const { u, objetivo } = await usuarioObjetivo(fd);
  const enlace = await enlaceContrasena(objetivo.email);
  await registrar("enlace_contrasena_generado", { userId: u.id, detalle: objetivo.email });
  refresh();
  return { ok: `Enlace para ${objetivo.name}. Sirve 15 minutos y una sola vez:`, enlace };
}

export async function cambiarAcceso(_: Estado, fd: FormData): Promise<Estado> {
  const { u, objetivo } = await usuarioObjetivo(fd);
  const h = await headers();
  if (objetivo.banned) {
    await auth.api.unbanUser({ body: { userId: objetivo.id }, headers: h });
    await registrar("usuario_reactivado", { userId: u.id, detalle: objetivo.email });
    refresh();
    return { ok: `${objetivo.name} puede volver a ingresar.` };
  }
  if (objetivo.id === u.id) return { error: "No puedes desactivar tu propia cuenta." };
  const activos = await db.user.count({ where: { OR: [{ banned: false }, { banned: null }] } });
  if (activos <= 1) return { error: "Debe quedar al menos un administrador activo." };
  await auth.api.banUser({ body: { userId: objetivo.id, banReason: `Desactivado por ${u.email}` }, headers: h });
  await registrar("usuario_desactivado", { userId: u.id, detalle: objetivo.email });
  refresh();
  return { ok: `${objetivo.name} quedó desactivado y se cerraron sus sesiones.` };
}

export async function cerrarSesiones(_: Estado, fd: FormData): Promise<Estado> {
  const { u, objetivo } = await usuarioObjetivo(fd);
  await auth.api.revokeUserSessions({ body: { userId: objetivo.id }, headers: await headers() });
  await registrar("sesiones_cerradas", { userId: u.id, detalle: objetivo.email });
  if (objetivo.id === u.id) redirect(rutaPanel("/ingresar"));
  refresh();
  return { ok: `Se cerraron todas las sesiones de ${objetivo.name}.` };
}
