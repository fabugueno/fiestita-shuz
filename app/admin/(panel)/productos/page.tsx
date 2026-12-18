import { fotosProducto } from "@/content/fotos";
import { urlFoto } from "@/lib/catalogo";
import { db } from "@/lib/db";
import { comunas } from "@/content/site";
import { COMUNA_GENERAL, pesos } from "@/lib/productos";
import { rutaPanel } from "@/lib/rutas";
import { exigirUsuario } from "@/lib/sesion";
import { Formulario } from "../../ui";
import { EditarLinea } from "./EditarLinea";
import { guardarHoraAdicional, guardarMovilizacion } from "./acciones";
import { EditorMovilizacion } from "./EditorMovilizacion";
import { InputPesos } from "./InputPesos";
import { ListaProductos } from "./ListaProductos";
import { NuevoProducto } from "./NuevoProducto";

const fecha = new Intl.DateTimeFormat("es-CL", { dateStyle: "short", timeStyle: "short", timeZone: "America/Santiago" });

function nombreCambio(c: { campo: string; detalle: string | null; producto: { nombre: string } | null }) {
  if (c.campo === "hora_adicional") return "Hora adicional";
  if (c.campo === "movilizacion") return `Movilización, ${c.detalle === "Otra comuna" ? "valor general" : c.detalle}`;
  const base = c.producto?.nombre ?? "Producto borrado";
  if (c.campo === "variante") return `${base}, ${c.detalle}`;
  return `${base}, ${c.campo === "costo" ? "costo" : "precio"}`;
}

export default async function Productos() {
  await exigirUsuario();
  const [lineas, ajustes, cambios] = await Promise.all([
    db.linea.findMany({
      orderBy: { orden: "asc" },
      include: {
        productos: {
          orderBy: { orden: "asc" },
          include: { _count: { select: { variantes: true } }, foto: { select: { actualizada: true } } },
        },
      },
    }),
    db.ajuste.findMany({ where: { OR: [{ clave: "hora_adicional" }, { clave: { startsWith: "movilizacion:" } }] } }),
    db.historialPrecio.findMany({ orderBy: { createdAt: "desc" }, take: 15, include: { producto: { select: { nombre: true } } } }),
  ]);
  const valor = (clave: string) => ajustes.find((a) => a.clave === clave)?.valor ?? "";
  // Siempre las comunas que se atienden (content/site.ts), más las que ya tengan valor guardado.
  const guardadas = ajustes.filter((a) => a.clave.startsWith("movilizacion:")).map((a) => a.clave.slice("movilizacion:".length)).filter((c) => c !== COMUNA_GENERAL);
  const comunasMovilizacion = [...comunas, ...guardadas.filter((c) => !comunas.includes(c))];
  const valoresMovilizacion = Object.fromEntries(guardadas.map((c) => [c, valor(`movilizacion:${c}`)]));
  const general = valor(`movilizacion:${COMUNA_GENERAL}`);

  return (
    <>
      <h1 className="titulo text-4xl">Productos</h1>
      <p className="mt-2 max-w-prose text-cacao-suave">
        Arrastra el asa de cada producto para cambiar su orden en la carta. Lo que muestres aquí aparece de inmediato en el sitio. Los precios y costos solo se ven en el
        panel.
      </p>

      <div className="mt-10 space-y-8">
        {lineas.map((l) => (
          <section key={l.id} aria-labelledby={`l-${l.id}`} className="rounded-2xl bg-white p-5 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-1">
                  <h2 id={`l-${l.id}`} className="titulo text-2xl text-frambuesa">
                    {l.nombre}
                  </h2>
                  <EditarLinea linea={{ id: l.id, nombre: l.nombre, bajada: l.bajada }} />
                </div>
                {l.bajada && <p className="mt-1 max-w-prose text-[0.9375rem] text-cacao-suave">{l.bajada}</p>}
              </div>
              <NuevoProducto lineaId={l.id} lineaNombre={l.nombre} />
            </div>

            {l.productos.length === 0 ? (
              <p className="mt-6 rounded-xl border border-dashed border-cacao/25 p-4 text-cacao-suave">
                Esta línea no tiene productos todavía. Usa &ldquo;Nuevo producto&rdquo; para crear el primero.
              </p>
            ) : (
              <div className="mt-4">
                <ListaProductos
                  key={l.productos.map((p) => `${p.id}${p.activo}${p.nombre}`).join()}
                  lineaId={l.id}
                  filas={l.productos.map((p) => ({
                    id: p.id,
                    nombre: p.nombre,
                    detalle: `${pesos(p.precio)}${p._count.variantes > 0 ? ` · ${p._count.variantes} ${p.varianteTitulo?.toLowerCase() ?? "variantes"}` : ""}`,
                    activo: p.activo,
                    href: rutaPanel(`/productos/${p.id}`),
                    foto: p.foto ? urlFoto(p.id, p.foto.actualizada) : (fotosProducto[p.id]?.src ?? null),
                  }))}
                />
              </div>
            )}
          </section>
        ))}
      </div>

      <section aria-labelledby="hora-t" className="mt-10 rounded-2xl bg-white p-6 sm:p-8">
        <h2 id="hora-t" className="titulo text-2xl">
          Hora adicional
        </h2>
        <p className="mt-1 mb-5 max-w-prose text-[0.9375rem] text-cacao-suave">
          Valor de cada hora que se suma al servicio base de 3 horas. Se usará al armar cotizaciones.
        </p>
        <Formulario accion={guardarHoraAdicional} boton="Guardar valor" className="grid max-w-xs gap-4">
          <label className="block font-semibold">
            Valor en pesos
            <InputPesos name="valor" defaultValue={valor("hora_adicional")} placeholder="Ej. 25.000" />
          </label>
        </Formulario>
      </section>

      <section aria-labelledby="mov-t" className="mt-10 rounded-2xl bg-white p-6 sm:p-8">
        <h2 id="mov-t" className="titulo text-2xl">
          Movilización por comuna
        </h2>
        <p className="mt-1 mb-5 max-w-prose text-[0.9375rem] text-cacao-suave">
          Lo que se cobra por llegar al evento. Elige una comuna, escribe su valor y repite con las demás: los cambios quedan en esta página hasta que pulses Guardar. Cada comuna de la lista necesita un valor.
        </p>
        <Formulario accion={guardarMovilizacion} boton="Guardar movilización" className="grid gap-6">
          <EditorMovilizacion key={JSON.stringify(valoresMovilizacion) + general} comunas={comunasMovilizacion} valores={valoresMovilizacion} general={general} />
        </Formulario>
      </section>

      <section aria-labelledby="hist-t" className="mt-10">
        <h2 id="hist-t" className="titulo text-2xl">
          Cambios de precio recientes
        </h2>
        {cambios.length === 0 ? (
          <p className="mt-3 text-cacao-suave">Todavía no se ha cambiado ningún precio.</p>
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
                {cambios.map((c) => (
                  <tr key={c.id} className="max-md:grid max-md:grid-cols-2 max-md:gap-x-4 max-md:gap-y-2 max-md:px-4 max-md:py-3">
                    <td data-label="Fecha" className="px-4 py-2.5 max-md:p-0 max-md:before:block max-md:before:text-xs max-md:before:font-semibold max-md:before:text-cacao-suave max-md:before:content-[attr(data-label)] whitespace-nowrap">{fecha.format(c.createdAt)}</td>
                    <td data-label="Quién" className="px-4 py-2.5 max-md:p-0 max-md:before:block max-md:before:text-xs max-md:before:font-semibold max-md:before:text-cacao-suave max-md:before:content-[attr(data-label)]">{c.userNombre ?? "Desconocido"}</td>
                    <td data-label="Qué" className="px-4 py-2.5 max-md:p-0 max-md:before:block max-md:before:text-xs max-md:before:font-semibold max-md:before:text-cacao-suave max-md:before:content-[attr(data-label)]">{nombreCambio(c)}</td>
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
