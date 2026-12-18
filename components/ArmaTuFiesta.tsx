"use client";

import { useState, type MouseEvent } from "react";
import { comunas, lineas, tiposEvento, sitio } from "@/content/site";
import { etiqueta } from "@/lib/cotizacion";
import { useCotizacion } from "@/lib/useCotizacion";
import { mensajeFiesta, validarPedido, type Pedido } from "@/lib/whatsapp";
import { BotonWsp } from "./BotonWsp";

const productos = lineas.flatMap((l) => l.productos).filter((x) => x.activo);

const campo =
  "mt-1.5 w-full min-h-12 rounded-xl border border-white/25 bg-white/5 px-3 text-base text-crema [color-scheme:dark] focus:border-mantequilla aria-invalid:border-2 aria-invalid:border-rosa";

const orden = ["servicios", "evento", "comuna", "fecha", "invitados"] as const;
const nombreCampo = { servicios: "servicios", evento: "tipo de evento", comuna: "comuna", fecha: "fecha", invitados: "invitados" };

function hoyLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function AvisoError({ id, texto }: { id: string; texto?: string }) {
  return texto ? (
    <span id={id} className="mt-1.5 block text-[0.9375rem] font-semibold text-mantequilla">
      {texto}
    </span>
  ) : null;
}

// Los servicios vienen de la cotización guardada en el navegador (también se agregan desde la página de cada producto).
// Evento, fecha, comuna e invitados no se guardan: solo arman el mensaje de WhatsApp.
export function ArmaTuFiesta() {
  const { items, agregar, quitar } = useCotizacion();
  const [p, setP] = useState<Omit<Pedido, "servicios">>({ evento: "", fecha: "", comuna: "", invitados: "" });
  // Fecha de hoy tomada al intentar enviar; mientras sea null no se muestran errores.
  const [hoy, setHoy] = useState<string | null>(null);
  const set = (k: keyof typeof p) => (e: { target: { value: string } }) => setP({ ...p, [k]: e.target.value });
  const item = (id: string) => items.find((i) => i.id === id);
  const alternar = (id: string) => (item(id) ? quitar(id) : agregar({ id, variantes: [] }));
  const servicios = items.flatMap((i) => {
    const x = productos.find((y) => y.id === i.id);
    return x ? [etiqueta(x.nombre, i.variantes)] : [];
  });
  const pedido = { ...p, servicios };
  const mensaje = mensajeFiesta(pedido, sitio.mensaje);
  const errores = hoy ? validarPedido(pedido, hoy) : {};
  const faltan = orden.filter((k) => errores[k]);

  const enviar = (e: MouseEvent<HTMLAnchorElement>) => {
    const h = hoyLocal();
    const err = validarPedido(pedido, h);
    const primero = orden.find((k) => err[k]);
    if (!primero) return; // todo completo: el enlace abre WhatsApp
    e.preventDefault();
    setHoy(h);
    document.getElementById(`campo-${primero}`)?.focus();
  };

  const props = (k: keyof typeof p) => ({
    id: `campo-${k}`,
    required: true,
    "aria-invalid": errores[k] ? true : undefined,
    "aria-describedby": errores[k] ? `error-${k}` : undefined,
    className: campo,
    value: p[k],
    onChange: set(k),
  });

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_22rem] lg:gap-14">
      <form onSubmit={(e) => e.preventDefault()} noValidate>
        <p className="mb-6 text-sm text-crema/80">Todos los campos son obligatorios.</p>
        <fieldset aria-describedby={errores.servicios ? "error-servicios" : undefined}>
          <legend className="font-semibold">¿Qué quieres en tu fiesta?</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {productos.map((x, i) => (
              <label
                key={x.id}
                className="flex min-h-11 cursor-pointer items-center rounded-full border border-white/25 px-3.5 text-[0.9375rem] transition-colors hover:border-white/60 has-checked:border-mantequilla has-checked:bg-mantequilla has-checked:font-semibold has-checked:text-cacao has-focus-visible:outline-[3px] has-focus-visible:outline-offset-2 has-focus-visible:outline-mantequilla"
              >
                <input
                  type="checkbox"
                  id={i === 0 ? "campo-servicios" : undefined}
                  className="sr-only"
                  checked={!!item(x.id)}
                  onChange={() => alternar(x.id)}
                />
                {etiqueta(x.nombre, item(x.id)?.variantes ?? [])}
              </label>
            ))}
          </div>
          <AvisoError id="error-servicios" texto={errores.servicios} />
        </fieldset>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <label className="font-semibold">
            Tipo de evento
            <select {...props("evento")}>
              <option value="">Elige uno</option>
              {tiposEvento.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <AvisoError id="error-evento" texto={errores.evento} />
          </label>
          <label className="font-semibold">
            Comuna
            <select {...props("comuna")}>
              <option value="">Elige una</option>
              {comunas.map((c) => (
                <option key={c}>{c}</option>
              ))}
              <option>Otra comuna</option>
            </select>
            <AvisoError id="error-comuna" texto={errores.comuna} />
          </label>
          <label className="font-semibold">
            Fecha
            <input type="date" min={hoy ?? undefined} {...props("fecha")} />
            <AvisoError id="error-fecha" texto={errores.fecha} />
          </label>
          <label className="font-semibold">
            Invitados
            <input
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              placeholder="Ej. 30"
              {...props("invitados")}
              className={`${campo} placeholder:text-white/60`}
            />
            <AvisoError id="error-invitados" texto={errores.invitados} />
          </label>
        </div>
      </form>

      <aside aria-labelledby="vista-t" className="self-start">
        <h3 id="vista-t" className="font-semibold">
          Tu mensaje
        </h3>
        <p className="mt-3 min-h-40 rounded-2xl rounded-tr-sm bg-crema p-4 text-[0.9375rem] whitespace-pre-line text-cacao shadow-lg shadow-black/20">
          {mensaje}
        </p>
        <BotonWsp mensaje={mensaje} onClick={enviar} className="mt-4 w-full justify-center">
          Enviar por WhatsApp
        </BotonWsp>
        <p role="status" className="mt-3 text-[0.9375rem] font-semibold text-mantequilla empty:hidden">
          {faltan.length > 0 && `Para enviar, completa: ${faltan.map((k) => nombreCampo[k]).join(", ")}.`}
        </p>
        <p className="mt-3 text-sm text-crema/75">
          Los servicios que elijas quedan guardados solo en este navegador; la fecha, la comuna y los invitados no se
          guardan.
        </p>
      </aside>
    </div>
  );
}
