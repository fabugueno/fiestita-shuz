"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { entrada } from "../../estilos";
import { Mensaje } from "../../ui";
import { guardarLinea } from "./acciones";

function Guardar() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-busy={pending} className="btn justify-center disabled:opacity-60">
      {pending ? "Guardando…" : "Guardar línea"}
    </button>
  );
}

function Formulario({ linea, alCerrar }: { linea: { id: string; nombre: string; bajada: string }; alCerrar: () => void }) {
  const [estado, enviar] = useActionState(guardarLinea, undefined);
  useEffect(() => {
    if (estado?.ok) alCerrar();
  }, [estado, alCerrar]);

  return (
    <form action={enviar} className="grid gap-5">
      <input type="hidden" name="id" value={linea.id} />
      <Mensaje estado={estado} />
      <label className="block font-semibold">
        Nombre
        <input name="nombre" defaultValue={linea.nombre} required maxLength={60} className={entrada} />
      </label>
      <label className="block font-semibold">
        Bajada
        <input name="bajada" defaultValue={linea.bajada} maxLength={160} className={entrada} />
      </label>
      <div className="flex flex-wrap gap-3">
        <Guardar />
        <button type="button" onClick={alCerrar} className="inline-flex min-h-12 items-center rounded-full border-2 border-frambuesa px-6 font-bold text-frambuesa-oscuro hover:bg-rosa">
          Cancelar
        </button>
      </div>
    </form>
  );
}

// Lápiz junto al título de la línea: abre un modal para cambiar su nombre y su bajada.
export function EditarLinea({ linea }: { linea: { id: string; nombre: string; bajada: string } }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [version, setVersion] = useState(0); // formulario nuevo en cada apertura, sin mensajes viejos
  const cerrar = () => dialogo.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setVersion((v) => v + 1);
          dialogo.current?.showModal();
        }}
        aria-label={`Editar la línea ${linea.nombre}`}
        title="Editar nombre de la línea"
        className="grid size-11 shrink-0 place-items-center rounded-full text-frambuesa-oscuro hover:bg-rosa focus-visible:outline-2 focus-visible:outline-frambuesa-oscuro"
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
      </button>
      <dialog
        ref={dialogo}
        aria-labelledby={`linea-${linea.id}-t`}
        onClick={(e) => e.target === e.currentTarget && cerrar()}
        className="m-auto max-h-[92svh] w-[min(30rem,calc(100vw-2rem))] overflow-y-auto rounded-3xl bg-crema p-0 text-cacao shadow-2xl backdrop:bg-cacao/60"
      >
        <div className="p-6 sm:p-8">
          <h2 id={`linea-${linea.id}-t`} className="titulo mb-6 text-2xl text-frambuesa">
            Editar línea
          </h2>
          <Formulario key={version} linea={linea} alCerrar={cerrar} />
        </div>
      </dialog>
    </>
  );
}
