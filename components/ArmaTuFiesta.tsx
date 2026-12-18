"use client";

import { useState, type MouseEvent } from "react";
import { comunas, tiposEvento, sitio } from "@/content/site";
import type { ProductoPublico } from "@/lib/catalogo";
import { etiqueta } from "@/lib/cotizacion";
import { useCotizacion } from "@/lib/useCotizacion";
import { mensajeFiesta, validarPedido, type Pedido } from "@/lib/whatsapp";
import { BotonWsp } from "./BotonWsp";

const campo =
  "mt-1.5 w-full min-h-12 rounded-xl border-2 border-cacao/50 bg-white px-3 text-base font-medium text-cacao focus:border-frambuesa aria-invalid:border-frambuesa aria-invalid:bg-rosa/60";

const orden = ["servicios", "evento", "comuna", "fecha", "invitados"] as const;
const nombreCampo = { servicios: "servicios", evento: "tipo de evento", comuna: "comuna", fecha: "fecha", invitados: "invitados" };

function hoyLocal() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Triángulo de aviso: el texto no depende solo del color.
function IconoAviso() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mt-0.5 shrink-0">
      <path d="M12 3.5 2.5 20h19L12 3.5Z" />
      <path d="M12 10v4.5M12 17.5v.01" />
    </svg>
  );
}

function AvisoError({ id, texto }: { id: string; texto?: string }) {
  return texto ? (
    <span id={id} className="mt-2 flex items-start gap-2 text-base font-bold text-frambuesa-oscuro">
      <IconoAviso />
      {texto}
    </span>
  ) : null;
}

// Los servicios vienen de la cotización guardada en el navegador (también se agregan desde la página de cada producto).
// Evento, fecha, comuna e invitados no se guardan: solo arman el mensaje de WhatsApp.
export function ArmaTuFiesta({ productos }: { productos: ProductoPublico[] }) {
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
      {/* Tarjeta clara dentro de la sección vino: así los errores en rojo se leen con 8:1 de contraste */}
      <form
        onSubmit={(e) => e.preventDefault()}
        noValidate
        className="claro self-start rounded-3xl bg-crema p-5 text-cacao shadow-[10px_10px_0_var(--color-frambuesa)] sm:p-8"
      >
        <p
          role="status"
          className="mb-6 flex items-start gap-3 rounded-xl border-2 border-frambuesa bg-rosa px-4 py-3 text-base font-bold text-frambuesa-oscuro empty:hidden"
        >
          {faltan.length > 0 && (
            <>
              <IconoAviso />
              Falta completar: {faltan.map((k) => nombreCampo[k]).join(", ")}.
            </>
          )}
        </p>
        <p className="mb-6 text-sm text-cacao-suave">Todos los campos son obligatorios.</p>
        <fieldset aria-describedby={errores.servicios ? "error-servicios" : undefined}>
          <legend className="font-bold">¿Qué quieres en tu fiesta?</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {productos.map((x, i) => (
              <label
                key={x.id}
                className="flex min-h-11 cursor-pointer items-center rounded-full border-2 border-cacao/50 px-3.5 text-[0.9375rem] transition-colors hover:border-frambuesa has-checked:border-frambuesa has-checked:bg-frambuesa has-checked:font-bold has-checked:text-white has-focus-visible:outline-[3px] has-focus-visible:outline-offset-2 has-focus-visible:outline-frambuesa-oscuro"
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
          <label className="font-bold">
            Tipo de evento
            <select {...props("evento")}>
              <option value="">Elige uno</option>
              {tiposEvento.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            <AvisoError id="error-evento" texto={errores.evento} />
          </label>
          <label className="font-bold">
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
          <label className="font-bold">
            Fecha
            <input type="date" min={hoy ?? undefined} {...props("fecha")} />
            <AvisoError id="error-fecha" texto={errores.fecha} />
          </label>
          <label className="font-bold">
            Invitados
            <input
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              placeholder="Ej. 30"
              {...props("invitados")}
              className={`${campo} placeholder:text-cacao-suave`}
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
        <p className="mt-3 text-sm text-crema/75">
          Los servicios que elijas quedan guardados solo en este navegador; la fecha, la comuna y los invitados no se
          guardan.
        </p>
      </aside>
    </div>
  );
}
