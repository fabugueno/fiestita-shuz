"use server";

import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { TAG_CATALOGO } from "@/lib/catalogo";
import { db } from "@/lib/db";
import { COMUNA_GENERAL, DESCRIPCION_ESTANDAR, leerPesos, MAX_FOTO, slugificar, tipoImagen, type TipoImagen } from "@/lib/productos";
import { exigirUsuario, registrar } from "@/lib/sesion";
import type { Estado } from "../../acciones";

const texto = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
// Nombre del grupo de variantes ("Tipos", "Sabores", "Tamaños"…). Con variantes y sin nombre, "Tipos". Sin nombre y sin variantes, no hay grupo.
function nombreGrupo(fd: FormData, hayVariantes: boolean): string | null | { error: string } {
  const t = texto(fd, "varianteTitulo").replace(/\s+/g, " ");
  if (t.length > 30) return { error: "El nombre del grupo de variantes admite hasta 30 caracteres." };
  return t || (hayVariantes ? "Tipos" : null);
}

const primerError = (e: z.ZodError) => e.issues[0]?.message ?? "Revisa los datos.";

// La landing lee el catálogo con caché: cada cambio la invalida para que se vea de inmediato.
function publicar() {
  updateTag(TAG_CATALOGO);
  refresh();
}

function pesosOError(fd: FormData, k: string, etiqueta: string): number | null | { error: string } {
  const v = leerPesos(texto(fd, k));
  return v === "invalido" ? { error: `${etiqueta}: escribe solo números enteros, sin decimales.` } : v;
}

// Foto del formulario: vacía = sin cambios. Se valida tamaño y tipo real (por los bytes).
type FotoLeida = { tipo: TipoImagen; datos: Uint8Array<ArrayBuffer> };
async function leerArchivo(f: FormDataEntryValue | null | undefined): Promise<FotoLeida | null | { error: string }> {
  if (!(f instanceof File) || f.size === 0) return null;
  if (f.size > MAX_FOTO) return { error: "La foto pesa más de 4 MB. Usa una más liviana." };
  const datos = new Uint8Array(await f.arrayBuffer());
  const tipo = tipoImagen(datos);
  return tipo ? { tipo, datos } : { error: "La foto debe ser JPG, PNG o WebP." };
}
const leerFoto = (fd: FormData) => leerArchivo(fd.get("foto"));

// ---------- Productos ----------

const datosBasicos = z.object({
  nombre: z.string().trim().min(2, "Escribe el nombre del producto.").max(60, "El nombre admite hasta 60 caracteres."),
  descripcion: z.string().trim().min(1, "Escribe una descripción corta.").max(200, "La descripción admite hasta 200 caracteres."),
  descripcionLarga: z.string().trim().max(2000, "La descripción larga admite hasta 2000 caracteres.").default(""),
  lineaId: z.string().min(1, "Elige una línea."),
});

export async function crearProducto(_: Estado, fd: FormData): Promise<Estado> {
  const u = await exigirUsuario();
  const d = datosBasicos.safeParse({ nombre: fd.get("nombre"), descripcion: fd.get("descripcion"), descripcionLarga: fd.get("descripcionLarga") ?? "", lineaId: fd.get("lineaId") });
  if (!d.success) return { error: primerError(d.error) };
  const id = slugificar(d.data.nombre);
  if (!id) return { error: "El nombre debe tener letras o números." };
  if (!(await db.linea.findUnique({ where: { id: d.data.lineaId } }))) return { error: "La línea no existe." };
  if (await db.producto.findUnique({ where: { id } })) return { error: "Ya existe un producto con ese nombre." };

  const precio = pesosOError(fd, "precio", "Precio");
  if (precio !== null && typeof precio === "object") return precio;
  const foto = await leerFoto(fd);
  if (foto && "error" in foto) return foto;

  // En este formulario las variantes se escriben una por línea; los precios propios se agregan al editar el producto.
  const nombres = [...new Set(texto(fd, "variantes").split("\n").map((x) => x.trim()).filter(Boolean))];
  if (nombres.some((n) => n.length > 60)) return { error: "Cada variante admite hasta 60 caracteres." };
  if (nombres.length > 40) return { error: "Hay demasiadas variantes (máximo 40)." };
  const varianteTitulo = nombreGrupo(fd, nombres.length > 0);
  if (varianteTitulo !== null && typeof varianteTitulo === "object") return varianteTitulo;

  const ultimo = await db.producto.aggregate({ where: { lineaId: d.data.lineaId }, _max: { orden: true } });
  await db.producto.create({
    data: {
      id,
      ...d.data,
      precio,
      varianteTitulo,
      activo: fd.get("activo") === "on",
      orden: (ultimo._max.orden ?? -1) + 1,
      variantes: { create: nombres.map((nombre, orden) => ({ nombre, orden })) },
      ...(foto ? { foto: { create: foto } } : {}),
    },
  });
  if (precio !== null) await db.historialPrecio.create({ data: { campo: "precio", productoId: id, anterior: null, nuevo: precio, userId: u.id, userNombre: u.nombre } });
  await registrar("producto_creado", { userId: u.id, detalle: d.data.nombre });
  publicar();
  return { ok: `${d.data.nombre} creado.` };
}

type FilaVariante = { id: string; nombre: string; precio: number | null; descripcionLarga: string; foto: FotoLeida | null; quitarFoto: boolean };

// Cada variante manda un valor por campo, en el mismo orden (v_id, v_nombre, v_precio, v_desc, v_foto, v_quitar).
async function leerVariantes(fd: FormData): Promise<FilaVariante[] | { error: string }> {
  const ids = fd.getAll("v_id").map(String);
  const nombres = fd.getAll("v_nombre").map((x) => String(x).trim());
  const precios = fd.getAll("v_precio").map(String);
  const descripciones = fd.getAll("v_desc").map((x) => String(x).trim());
  const fotos = fd.getAll("v_foto");
  const quitar = fd.getAll("v_quitar").map(String);
  const filas: FilaVariante[] = [];
  for (const [i, nombre] of nombres.entries()) {
    if (!nombre) continue; // fila vacía: si tenía id, se elimina
    if (nombre.length > 60) return { error: `La variante "${nombre.slice(0, 20)}…" es demasiado larga (máximo 60 caracteres).` };
    const p = leerPesos(precios[i] ?? "");
    if (p === "invalido") return { error: `Precio de "${nombre}": escribe solo números enteros.` };
    const descripcionLarga = descripciones[i] ?? "";
    if (descripcionLarga.length > 2000) return { error: `La descripción larga de "${nombre}" admite hasta 2000 caracteres.` };
    const foto = await leerArchivo(fotos[i]);
    if (foto && "error" in foto) return { error: `Foto de "${nombre}": ${foto.error}` };
    filas.push({ id: ids[i] ?? "", nombre, precio: p, descripcionLarga, foto, quitarFoto: quitar[i] === "1" });
  }
  if (filas.length > 40) return { error: "Hay demasiadas variantes (máximo 40)." };
  const vistos = new Set<string>();
  for (const f of filas) {
    const k = f.nombre.toLowerCase();
    if (vistos.has(k)) return { error: `La variante "${f.nombre}" está repetida.` };
    vistos.add(k);
  }
  return filas;
}

export async function guardarProducto(_: Estado, fd: FormData): Promise<Estado> {
  const u = await exigirUsuario();
  const id = texto(fd, "id");
  const actual = await db.producto.findUnique({ where: { id }, include: { variantes: true } });
  if (!actual) return { error: "El producto ya no existe." };

  const d = datosBasicos.safeParse({ nombre: fd.get("nombre"), descripcion: fd.get("descripcion"), descripcionLarga: fd.get("descripcionLarga") ?? "", lineaId: fd.get("lineaId") });
  if (!d.success) return { error: primerError(d.error) };
  if (!(await db.linea.findUnique({ where: { id: d.data.lineaId } }))) return { error: "La línea no existe." };

  const precio = pesosOError(fd, "precio", "Precio");
  if (precio !== null && typeof precio === "object") return precio;
  const filas = await leerVariantes(fd);
  if (!Array.isArray(filas)) return filas;
  const foto = await leerFoto(fd);
  if (foto && "error" in foto) return foto;
  const quitarFoto = fd.get("quitarFoto") === "on";
  const varianteTitulo = nombreGrupo(fd, filas.length > 0);
  if (varianteTitulo !== null && typeof varianteTitulo === "object") return varianteTitulo;

  // Si el texto es el estándar (o el del producto, en las variantes), se guarda vacío: sigue heredándolo.
  const largaProducto = d.data.descripcionLarga === DESCRIPCION_ESTANDAR ? "" : d.data.descripcionLarga;
  d.data.descripcionLarga = largaProducto;
  for (const f of filas) if (f.descripcionLarga === (largaProducto || DESCRIPCION_ESTANDAR)) f.descripcionLarga = "";
  const activo = fd.get("activo") === "on";
  const cambios: { campo: string; detalle: string | null; anterior: number | null; nuevo: number | null }[] = [];
  if (precio !== actual.precio) cambios.push({ campo: "precio", detalle: null, anterior: actual.precio, nuevo: precio });

  const porId = new Map(actual.variantes.map((v) => [v.id, v]));
  const quedan = new Set(filas.map((f) => f.id).filter((x) => porId.has(x)));
  for (const f of filas) {
    const previa = porId.get(f.id);
    if (previa && previa.precio !== f.precio) {
      cambios.push({ campo: "variante", detalle: f.nombre, anterior: previa.precio, nuevo: f.precio });
    } else if (!previa && f.precio !== null) {
      cambios.push({ campo: "variante", detalle: f.nombre, anterior: null, nuevo: f.precio });
    }
  }

  await db.$transaction(async (tx) => {
    await tx.producto.update({ where: { id }, data: { ...d.data, activo, varianteTitulo, precio } });
    await tx.variante.deleteMany({ where: { productoId: id, id: { notIn: [...quedan] } } });
    for (const [orden, f] of filas.entries()) {
      const datos = { nombre: f.nombre, precio: f.precio, descripcionLarga: f.descripcionLarga, orden };
      const varianteId = porId.has(f.id)
        ? (await tx.variante.update({ where: { id: f.id }, data: datos })).id
        : (await tx.variante.create({ data: { productoId: id, ...datos } })).id;
      if (f.foto) await tx.fotoVariante.upsert({ where: { varianteId }, create: { varianteId, ...f.foto }, update: { ...f.foto, actualizada: new Date() } });
      else if (f.quitarFoto) await tx.fotoVariante.deleteMany({ where: { varianteId } });
    }
    for (const c of cambios) await tx.historialPrecio.create({ data: { ...c, productoId: id, userId: u.id, userNombre: u.nombre } });
    if (foto) await tx.fotoProducto.upsert({ where: { productoId: id }, create: { productoId: id, ...foto }, update: { ...foto, actualizada: new Date() } });
    else if (quitarFoto) await tx.fotoProducto.deleteMany({ where: { productoId: id } });
  });
  await registrar("producto_editado", { userId: u.id, detalle: d.data.nombre });
  publicar();
  return { ok: "Cambios guardados. Ya se ven en el sitio." };
}

export async function alternarActivo(_: Estado, fd: FormData): Promise<Estado> {
  const u = await exigirUsuario();
  const p = await db.producto.findUnique({ where: { id: texto(fd, "id") } });
  if (!p) return { error: "El producto ya no existe." };
  await db.producto.update({ where: { id: p.id }, data: { activo: !p.activo } });
  await registrar(p.activo ? "producto_desactivado" : "producto_activado", { userId: u.id, detalle: p.nombre });
  publicar();
  return { ok: p.activo ? `${p.nombre} dejó de mostrarse en el sitio.` : `${p.nombre} ya se muestra en el sitio.` };
}

// Recibe los ids de una línea en el nuevo orden (arrastrar y soltar). Debe traer exactamente los productos de esa línea.
export async function ordenarProductos(lineaId: string, ids: string[]): Promise<Estado> {
  await exigirUsuario();
  const actuales = await db.producto.findMany({ where: { lineaId }, select: { id: true } });
  const mismos = ids.length === actuales.length && new Set(ids).size === ids.length && actuales.every((p) => ids.includes(p.id));
  if (!mismos) return { error: "La lista cambió mientras la ordenabas. Recarga la página e inténtalo de nuevo." };
  await db.$transaction(ids.map((id, orden) => db.producto.update({ where: { id }, data: { orden } })));
  publicar();
  return { ok: "Orden guardado." };
}

// ---------- Líneas ----------

const datosLinea = z.object({
  nombre: z.string().trim().min(2, "Escribe el nombre de la línea.").max(60, "El nombre admite hasta 60 caracteres."),
  bajada: z.string().trim().max(160, "La bajada admite hasta 160 caracteres."),
});

export async function guardarLinea(_: Estado, fd: FormData): Promise<Estado> {
  const u = await exigirUsuario();
  const d = datosLinea.safeParse({ nombre: fd.get("nombre"), bajada: fd.get("bajada") });
  if (!d.success) return { error: primerError(d.error) };
  const id = texto(fd, "id");
  if (!(await db.linea.findUnique({ where: { id } }))) return { error: "La línea ya no existe." };
  await db.linea.update({ where: { id }, data: d.data });
  await registrar("linea_editada", { userId: u.id, detalle: d.data.nombre });
  publicar();
  return { ok: "Línea guardada." };
}



export async function guardarHoraAdicional(_: Estado, fd: FormData): Promise<Estado> {
  const u = await exigirUsuario();
  const nuevo = pesosOError(fd, "valor", "Valor de la hora adicional");
  if (nuevo !== null && typeof nuevo === "object") return nuevo;
  const previo = await db.ajuste.findUnique({ where: { clave: "hora_adicional" } });
  const anterior = previo ? Number(previo.valor) : null;
  if (nuevo === anterior) return { ok: "Sin cambios." };
  if (nuevo === null) await db.ajuste.deleteMany({ where: { clave: "hora_adicional" } });
  else await db.ajuste.upsert({ where: { clave: "hora_adicional" }, create: { clave: "hora_adicional", valor: String(nuevo) }, update: { valor: String(nuevo) } });
  await db.historialPrecio.create({ data: { campo: "hora_adicional", anterior, nuevo, userId: u.id, userNombre: u.nombre } });
  await registrar("hora_adicional_editada", { userId: u.id });
  refresh();
  return { ok: "Valor de la hora adicional guardado." };
}

// ---------- Movilización por comuna ----------

// Un valor por comuna (y uno para "Otra comuna"). Vacío = sin valor definido.
export async function guardarMovilizacion(_: Estado, fd: FormData): Promise<Estado> {
  const u = await exigirUsuario();
  const nombres = fd.getAll("comuna").map(String);
  const valores = fd.getAll("valor").map(String);
  const previos = await db.ajuste.findMany({ where: { clave: { startsWith: "movilizacion:" } } });
  const antes = new Map(previos.map((a) => [a.clave.slice("movilizacion:".length), Number(a.valor)]));
  // Lo que no llega en el formulario (una comuna quitada de la lista) queda sin valor: se borra.
  const nuevos = new Map<string, number | null>([...antes.keys()].map((c) => [c, null]));
  const vistas = new Set<string>();
  for (const [i, c] of nombres.entries()) {
    if (!c || c.length > 40) return { error: "El nombre de una comuna no es válido (hasta 40 caracteres)." };
    if (vistas.has(c.toLowerCase())) return { error: `${c} está repetida.` };
    vistas.add(c.toLowerCase());
    const v = leerPesos(valores[i] ?? "");
    if (v === "invalido") return { error: `${c}: escribe solo números enteros, sin decimales.` };
    if (v === null && c !== COMUNA_GENERAL) return { error: `${c} necesita un valor. Escríbelo o quítala de la lista.` };
    nuevos.set(c, v);
  }
  const cambiados = [...nuevos].filter(([c, v]) => v !== (antes.get(c) ?? null));
  if (!cambiados.length) return { ok: "Sin cambios." };
  await db.$transaction(async (tx) => {
    for (const [c, v] of cambiados) {
      const clave = `movilizacion:${c}`;
      if (v === null) await tx.ajuste.deleteMany({ where: { clave } });
      else await tx.ajuste.upsert({ where: { clave }, create: { clave, valor: String(v) }, update: { valor: String(v) } });
      await tx.historialPrecio.create({ data: { campo: "movilizacion", detalle: c, anterior: antes.get(c) ?? null, nuevo: v, userId: u.id, userNombre: u.nombre } });
    }
  });
  const cambios = cambiados.length;
  await registrar("movilizacion_editada", { userId: u.id, detalle: `${cambios} ${cambios === 1 ? "comuna" : "comunas"}` });
  refresh();
  return { ok: "Valores de movilización guardados." };
}
