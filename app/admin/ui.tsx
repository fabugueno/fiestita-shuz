"use client";

import { useActionState, useState, type ReactNode } from "react";
import { entrada } from "./estilos";
import { useFormStatus } from "react-dom";
import type { Estado } from "./acciones";

type Accion = (estado: Estado, fd: FormData) => Promise<Estado>;

export function Campo({ etiqueta, ayuda, ...props }: { etiqueta: string; ayuda?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block font-semibold">
      {etiqueta}
      <input className={entrada} {...props} />
      {ayuda && <span className="mt-1 block text-sm font-medium text-cacao-suave">{ayuda}</span>}
    </label>
  );
}

function Enviar({ children, variante }: { children: ReactNode; variante?: "suave" }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={
        variante === "suave"
          ? "inline-flex min-h-11 items-center rounded-full border border-frambuesa/40 px-4 text-[0.9375rem] font-bold text-frambuesa-oscuro hover:bg-rosa disabled:opacity-60"
          : "btn justify-center disabled:opacity-60"
      }
    >
      {pending ? "Procesando…" : children}
    </button>
  );
}

function Copiar({ texto }: { texto: string }) {
  const [copiado, setCopiado] = useState(false);
  return (
    <button
      type="button"
      onClick={() => navigator.clipboard.writeText(texto).then(() => setCopiado(true))}
      className="mt-2 inline-flex min-h-11 items-center rounded-full bg-cacao px-4 font-bold text-crema"
    >
      {copiado ? "Copiado" : "Copiar enlace"}
    </button>
  );
}

export function Mensaje({ estado }: { estado: Estado }) {
  return (
    <div role="status" aria-live="polite" className="empty:hidden">
      {estado?.error && (
        <p className="rounded-xl border border-frambuesa/40 bg-rosa px-4 py-3 font-semibold text-frambuesa-oscuro">
          {estado.error}
        </p>
      )}
      {estado?.ok && (
        <div className="rounded-xl border border-cacao/15 bg-white px-4 py-3">
          <p className="font-semibold">{estado.ok}</p>
          {estado.enlace && (
            <>
              <p className="mt-2 font-mono text-sm break-all text-cacao-suave">{estado.enlace}</p>
              <Copiar texto={estado.enlace} />
            </>
          )}
        </div>
      )}
    </div>
  );
}

// Formulario con Server Action: muestra el error o el resultado y deshabilita el botón mientras envía.
export function Formulario({
  accion,
  boton,
  variante,
  children,
  className = "grid gap-5",
  mensajeArriba = false,
  botonFijo = false,
}: {
  accion: Accion;
  boton: ReactNode;
  variante?: "suave";
  children?: ReactNode;
  className?: string;
  mensajeArriba?: boolean;
  // En celular, el botón queda fijo sobre la barra de navegación (con su mensaje), para no tener que volver al final de un formulario largo.
  botonFijo?: boolean;
}) {
  const [estado, enviar] = useActionState(accion, undefined);
  return (
    <form action={enviar} className={className}>
      {mensajeArriba && !botonFijo && <Mensaje estado={estado} />}
      {children}
      {botonFijo ? (
        <div className="sticky bottom-0 z-10 -mx-4 grid gap-2 border-t border-linea bg-crema px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0">
          <Mensaje estado={estado} />
          <div>
            <Enviar variante={variante}>{boton}</Enviar>
          </div>
        </div>
      ) : (
        <>
          <div>
            <Enviar variante={variante}>{boton}</Enviar>
          </div>
          {!mensajeArriba && <Mensaje estado={estado} />}
        </>
      )}
    </form>
  );
}
