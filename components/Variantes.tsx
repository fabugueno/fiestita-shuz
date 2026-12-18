"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ProductoPublico } from "@/lib/catalogo";
import { etiqueta } from "@/lib/cotizacion";
import { useCotizacion } from "@/lib/useCotizacion";

// Marca tipos o sabores y agrega el producto a la cotización, que se completa en "Arma tu fiesta".
export function Variantes({ producto, nombres, alEnfocar }: { producto: ProductoPublico; nombres: Record<string, string>; alEnfocar?: (nombre: string | null) => void }) {
  const { items, agregar } = useCotizacion();
  const [elegidas, setElegidas] = useState<string[]>([]);
  const [agregado, setAgregado] = useState("");
  const dialogo = useRef<HTMLDialogElement>(null);
  const v = producto.variantes;
  // La ficha muestra la última variante marcada; al desmarcarla vuelve a la anterior o al producto.
  const alternar = (o: string) => {
    const nuevas = elegidas.includes(o) ? elegidas.filter((x) => x !== o) : [...elegidas, o];
    setElegidas(nuevas);
    alEnfocar?.(nuevas.at(-1) ?? null);
  };

  // Next conserva el estado de la página al volver con "atrás": sin esto el modal reaparecería abierto.
  useEffect(() => {
    const d = dialogo.current;
    return () => d?.close();
  }, []);

  const agregarACotizacion = () => {
    // en el orden en que aparecen, no en el que se marcaron
    const variantes = v ? v.opciones.filter((o) => elegidas.includes(o)) : [];
    agregar({ id: producto.id, variantes });
    setAgregado(etiqueta(producto.nombre, variantes));
    dialogo.current?.showModal();
  };

  return (
    <div className="mt-8">
      {v && v.opciones.length > 0 && (
        <fieldset>
          <legend className="font-bold">{v.titulo}</legend>
          <p className="text-[0.9375rem] text-cacao-suave">Marca los que quieras en tu fiesta.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {v.opciones.map((o) => (
              <label
                key={o}
                className="flex min-h-11 cursor-pointer items-center rounded-full border-2 border-frambuesa bg-crema px-5 font-bold text-frambuesa-oscuro transition-colors hover:border-frambuesa has-checked:border-frambuesa has-checked:bg-frambuesa has-checked:text-white has-focus-visible:outline-[3px] has-focus-visible:outline-offset-2 has-focus-visible:outline-frambuesa-oscuro"
              >
                <input type="checkbox" className="sr-only" checked={elegidas.includes(o)} onChange={() => alternar(o)} />
                {o}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {v && v.opciones.length === 0 && (
        <p className="rounded-2xl bg-rosa px-5 py-4">
          <span className="font-bold">{v.titulo}:</span> pregúntanos cuáles hay disponibles para tu fecha.
        </p>
      )}

      <button type="button" onClick={agregarACotizacion} className="btn mt-6">
        Agregar a mi cotización
      </button>

      <dialog
        ref={dialogo}
        aria-labelledby="agregado-t"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
        className="m-auto w-[min(31rem,calc(100vw-2rem))] rounded-3xl bg-crema p-0 text-cacao shadow-2xl backdrop:bg-cacao/60"
      >
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="agregado-t" className="titulo text-2xl text-frambuesa sm:text-3xl">
                ¡Listo! Lo sumamos a tu cotización
              </h2>
              <p className="mt-2 text-lg font-bold">{agregado}</p>
            </div>
            <button
              type="button"
              aria-label="Cerrar"
              onClick={() => dialogo.current?.close()}
              className="-mt-1 -mr-2 grid size-11 shrink-0 place-items-center rounded-full text-2xl leading-none text-cacao-suave hover:bg-rosa"
            >
              ×
            </button>
          </div>
          <p className="mt-5 font-bold">Llevas en tu cotización:</p>
          <ul className="mt-2 list-disc pl-5 text-cacao-suave">
            {items.map((i) => (
              <li key={i.id}>{etiqueta(nombres[i.id] ?? i.id, i.variantes)}</li>
            ))}
          </ul>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/#productos"
              onClick={() => dialogo.current?.close()}
              className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full border-2 border-frambuesa px-4 text-center font-bold whitespace-nowrap text-frambuesa-oscuro hover:bg-rosa"
            >
              Agregar otro servicio
            </Link>
            <Link href="/#arma" onClick={() => dialogo.current?.close()} className="btn flex-1 justify-center">
              Ir a la cotización
            </Link>
          </div>
        </div>
      </dialog>
    </div>
  );
}
