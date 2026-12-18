"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { entrada } from "../../estilos";
import { Mensaje } from "../../ui";
import { InputPesos } from "./InputPesos";
import { crearProducto } from "./acciones";

function Crear() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} aria-busy={pending} className="btn justify-center disabled:opacity-60">
      {pending ? "Creando…" : "Crear producto"}
    </button>
  );
}

function Formulario({ lineaId, alCerrar }: { lineaId: string; alCerrar: () => void }) {
  const [estado, enviar] = useActionState(crearProducto, undefined);
  useEffect(() => {
    if (estado?.ok) alCerrar();
  }, [estado, alCerrar]);

  return (
    <form action={enviar} className="grid gap-5">
      <input type="hidden" name="lineaId" value={lineaId} />
      <Mensaje estado={estado} />
      <label className="block font-semibold">
        Nombre
        <input name="nombre" required maxLength={60} className={entrada} />
      </label>
      <div className="grid">
        <label htmlFor="descripcion" className="font-semibold">
          Descripción corta
        </label>
        <textarea id="descripcion" name="descripcion" required maxLength={200} rows={3} className={`${entrada} h-28 resize-none py-3`} />
      </div>
      <div className="grid">
        <label htmlFor="descripcionLarga" className="font-semibold">
          Descripción larga (opcional)
        </label>
        <textarea id="descripcionLarga" name="descripcionLarga" maxLength={2000} rows={5} className={`${entrada} h-36 resize-none py-3`} />
      </div>
      <label className="block font-semibold">
        Imagen
        <input name="foto" type="file" accept="image/jpeg,image/png,image/webp" className={`${entrada} py-2 text-sm file:mr-3 file:rounded-full file:border-0 file:bg-frambuesa file:px-4 file:py-2 file:font-bold file:text-white`} />
        <span className="mt-1 block text-sm font-medium text-cacao-suave">JPG, PNG o WebP de hasta 4 MB. Si no subes una, el producto queda sin imagen.</span>
      </label>
      <label className="block font-semibold">
        Precio
        <InputPesos name="precio" placeholder="Ej. 120.000" />
        <span className="mt-1.5 block text-[0.9375rem] font-normal text-cacao-suave">Pesos chilenos, para el servicio base de 3 horas. Solo se usa en cotizaciones internas.</span>
      </label>
      <fieldset className="grid gap-3 rounded-xl border border-linea p-4">
        <legend className="px-1 font-semibold">Variantes (opcional)</legend>
        <label className="block text-[0.9375rem] font-semibold">
          Nombre del grupo
          <input name="varianteTitulo" maxLength={30} placeholder="Tipos" className={entrada} />
        </label>
        <label className="block text-[0.9375rem] font-semibold">
          Una por línea
          <textarea name="variantes" rows={3} className={`${entrada} py-3`} />
        </label>
      </fieldset>
      <label className="flex min-h-11 items-center gap-3 font-semibold">
        <input type="checkbox" name="activo" defaultChecked className="size-5 accent-frambuesa" />
        Mostrar en el sitio al crearlo
      </label>
      <div className="flex flex-wrap gap-3">
        <Crear />
        <button type="button" onClick={alCerrar} className="inline-flex min-h-12 items-center rounded-full border-2 border-frambuesa px-6 font-bold text-frambuesa-oscuro hover:bg-rosa">
          Cancelar
        </button>
      </div>
    </form>
  );
}

// Botón que abre un modal con todos los datos del producto nuevo, dentro de la lista de su línea.
export function NuevoProducto({ lineaId, lineaNombre }: { lineaId: string; lineaNombre: string }) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const [version, setVersion] = useState(0); // al abrir se monta un formulario nuevo, sin datos ni mensajes viejos
  const cerrar = () => dialogo.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setVersion((v) => v + 1);
          dialogo.current?.showModal();
        }}
        className="btn"
      >
        Nuevo producto
      </button>
      <dialog
        ref={dialogo}
        aria-labelledby={`nuevo-${lineaId}-t`}
        onClick={(e) => e.target === e.currentTarget && cerrar()}
        className="m-auto max-h-[92svh] w-[min(34rem,calc(100vw-2rem))] overflow-y-auto rounded-3xl bg-crema p-0 text-cacao shadow-2xl backdrop:bg-cacao/60"
      >
        <div className="p-6 sm:p-8">
          <h2 id={`nuevo-${lineaId}-t`} className="titulo text-2xl text-frambuesa sm:text-3xl">
            Nuevo producto
          </h2>
          <p className="mt-1 mb-6 text-[0.9375rem] text-cacao-suave">Se agrega al final de &ldquo;{lineaNombre}&rdquo;.</p>
          <Formulario key={version} lineaId={lineaId} alCerrar={cerrar} />
        </div>
      </dialog>
    </>
  );
}
