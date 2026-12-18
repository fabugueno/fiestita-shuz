import Link from "next/link";
import { notFound } from "next/navigation";
import { fotosProducto } from "@/content/fotos";
import { urlFoto, urlFotoVariante } from "@/lib/catalogo";
import { db } from "@/lib/db";
import { DESCRIPCION_ESTANDAR, pesos } from "@/lib/productos";
import { rutaPanel } from "@/lib/rutas";
import { exigirUsuario } from "@/lib/sesion";
import { entrada } from "../../../estilos";
import { Formulario } from "../../../ui";
import { EditorVariantes } from "../EditorVariantes";
import { InputPesos } from "../InputPesos";
import { guardarProducto } from "../acciones";
import { SelectorImagen } from "../SelectorImagen";

const fecha = new Intl.DateTimeFormat("es-CL", { dateStyle: "short", timeStyle: "short", timeZone: "America/Santiago" });

export default async function EditarProducto({ params }: PageProps<"/admin/productos/[id]">) {
  await exigirUsuario();
  const { id } = await params;
  const [p, lineas, historial] = await Promise.all([
    db.producto.findUnique({ where: { id }, include: { variantes: { orderBy: { orden: "asc" }, include: { foto: { select: { actualizada: true } } } }, foto: { select: { actualizada: true } } } }),
    db.linea.findMany({ orderBy: { orden: "asc" } }),
    db.historialPrecio.findMany({ where: { productoId: id }, orderBy: { createdAt: "desc" }, take: 20 }),
  ]);
  if (!p) notFound();
  const foto = fotosProducto[p.id];
  const propia = p.foto;

  return (
    <>
      <Link href={rutaPanel("/productos")} className="inline-flex min-h-11 items-center font-bold text-frambuesa-oscuro underline underline-offset-4">
        Volver a productos
      </Link>
      <h1 className="titulo mt-2 text-4xl">{p.nombre}</h1>
      <p className="mt-2 text-cacao-suave">
        Dirección en el sitio: <span className="font-mono text-sm">/productos/{p.id}</span> (no cambia aunque cambies el nombre).
        {p.activo ? (
          <>
            {" "}
            <Link href={`/productos/${p.id}`} className="font-bold text-frambuesa-oscuro underline underline-offset-4">
              Ver en el sitio
            </Link>
          </>
        ) : (
          " Hoy está oculto."
        )}
      </p>

      <Formulario accion={guardarProducto} boton="Guardar cambios" className="mt-8 grid gap-8" botonFijo>
        <input type="hidden" name="id" value={p.id} />

        <section aria-labelledby="datos-t" className="rounded-2xl bg-white p-6 sm:p-8">
          <h2 id="datos-t" className="titulo text-2xl">
            Datos
          </h2>
          <div className="mt-5 grid gap-8 md:grid-cols-[16rem_1fr]">
            <SelectorImagen actual={propia ? urlFoto(p.id, propia.actualizada) : (foto?.src ?? null)} nombre={p.nombre} propia={!!propia} />

            <div className="grid content-start gap-5">
              <label className="block font-semibold">
                Nombre
                <input name="nombre" defaultValue={p.nombre} required maxLength={60} className={entrada} />
              </label>
              <div className="grid">
                <label htmlFor="descripcion" className="font-semibold">
                  Descripción corta
                </label>
                <textarea id="descripcion" name="descripcion" defaultValue={p.descripcion} required maxLength={200} rows={4} className={`${entrada} h-28 resize-none py-3`} />
              </div>
              <div className="grid">
                <label htmlFor="descripcionLarga" className="font-semibold">
                  Descripción larga
                </label>
                <textarea
                  id="descripcionLarga"
                  name="descripcionLarga"
                  defaultValue={p.descripcionLarga || DESCRIPCION_ESTANDAR}
                  maxLength={2000}
                  rows={6}
                  className={`${entrada} h-40 resize-none py-3`}
                />
              </div>
              <label className="block font-semibold">
                Línea
                <select name="lineaId" defaultValue={p.lineaId} className={entrada}>
                  {lineas.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.nombre}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block font-semibold">
                Precio
                <InputPesos name="precio" defaultValue={p.precio ?? ""} placeholder="Ej. 120.000" />
                <span className="mt-1.5 block text-[0.9375rem] font-normal text-cacao-suave">
                  En pesos chilenos, sin decimales, para el servicio base de 3 horas. Solo se usa en cotizaciones internas: no se muestra en el sitio.
                </span>
              </label>
              <label className="flex min-h-11 items-center gap-3 font-semibold">
                <input type="checkbox" name="activo" defaultChecked={p.activo} className="size-5 accent-frambuesa" />
                Mostrar en el sitio
              </label>
            </div>
          </div>
        </section>

        <EditorVariantes
          titulo={p.varianteTitulo ?? ""}
          fotoBase={propia ? urlFoto(p.id, propia.actualizada) : (foto?.src ?? null)}
          textoBase={p.descripcionLarga || DESCRIPCION_ESTANDAR}
          inicial={p.variantes.map((v) => ({
            id: v.id,
            nombre: v.nombre,
            precio: v.precio,
            descripcionLarga: v.descripcionLarga,
            fotoUrl: v.foto ? urlFotoVariante(v.id, v.foto.actualizada) : null,
          }))}
        />
      </Formulario>

      <section aria-labelledby="hist-t" className="mt-10">
        <h2 id="hist-t" className="titulo text-2xl">
          Historial de precios
        </h2>
        {historial.length === 0 ? (
          <p className="mt-3 text-cacao-suave">Todavía no hay cambios de precio en este producto.</p>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-2xl bg-white">
            <table className="w-full text-left text-[0.9375rem] max-md:block md:min-w-[36rem]">
              <thead className="border-b border-linea text-cacao-suave max-md:sr-only">
                <tr>
                  <th className="px-4 py-3 font-semibold">Fecha</th>
                  <th className="px-4 py-3 font-semibold">Quién</th>
                  <th className="px-4 py-3 font-semibold">Qué</th>
                  <th className="px-4 py-3 font-semibold">Antes</th>
                  <th className="px-4 py-3 font-semibold">Ahora</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-linea max-md:block">
                {historial.map((c) => (
                  <tr key={c.id} className="max-md:grid max-md:grid-cols-2 max-md:gap-x-4 max-md:gap-y-2 max-md:px-4 max-md:py-3">
                    <td data-label="Fecha" className="px-4 py-2.5 max-md:p-0 max-md:before:block max-md:before:text-xs max-md:before:font-semibold max-md:before:text-cacao-suave max-md:before:content-[attr(data-label)] whitespace-nowrap">{fecha.format(c.createdAt)}</td>
                    <td data-label="Quién" className="px-4 py-2.5 max-md:p-0 max-md:before:block max-md:before:text-xs max-md:before:font-semibold max-md:before:text-cacao-suave max-md:before:content-[attr(data-label)]">{c.userNombre ?? "Desconocido"}</td>
                    <td data-label="Qué" className="px-4 py-2.5 max-md:p-0 max-md:before:block max-md:before:text-xs max-md:before:font-semibold max-md:before:text-cacao-suave max-md:before:content-[attr(data-label)]">{c.campo === "variante" ? `Variante ${c.detalle}` : "Precio"}</td>
                    <td data-label="Antes" className="px-4 py-2.5 max-md:p-0 max-md:before:block max-md:before:text-xs max-md:before:font-semibold max-md:before:text-cacao-suave max-md:before:content-[attr(data-label)]">{pesos(c.anterior)}</td>
                    <td data-label="Ahora" className="px-4 py-2.5 max-md:p-0 max-md:before:block max-md:before:text-xs max-md:before:font-semibold max-md:before:text-cacao-suave max-md:before:content-[attr(data-label)] font-semibold">{pesos(c.nuevo)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
