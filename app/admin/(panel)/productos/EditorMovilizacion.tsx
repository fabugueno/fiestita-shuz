"use client";

import { useState } from "react";
import { entrada } from "../../estilos";
import { InputPesos } from "./InputPesos";

const clp = (v: string) => `$${Number(v).toLocaleString("es-CL")}`;

// Un solo selector de comuna y un solo campo de valor. Al elegir una comuna se carga su valor; los cambios quedan en
// el navegador (en todas las comunas que se toquen) hasta pulsar "Guardar movilización".
export function EditorMovilizacion({ comunas, valores, general }: { comunas: string[]; valores: Record<string, string>; general: string }) {
  const [nombres, setNombres] = useState(comunas);
  const [datos, setDatos] = useState<Record<string, string>>(() => Object.fromEntries(comunas.map((c) => [c, valores[c] ?? ""])));
  const [actual, setActual] = useState(comunas[0] ?? "");
  const [nueva, setNueva] = useState<string | null>(null);
  const [errorNueva, setErrorNueva] = useState("");

  const cambios = nombres.filter((c) => (datos[c] ?? "") !== (valores[c] ?? "")).length + comunas.filter((c) => !nombres.includes(c)).length;
  const sinValor = nombres.filter((c) => !(datos[c] ?? "").trim());

  const agregar = () => {
    const n = (nueva ?? "").trim().replace(/\s+/g, " ");
    if (!n) return setErrorNueva("Escribe el nombre de la comuna.");
    const existente = nombres.find((c) => c.toLowerCase() === n.toLowerCase());
    if (existente) {
      setActual(existente);
    } else {
      setNombres((l) => [...l, n]);
      setDatos((d) => ({ ...d, [n]: "" }));
      setActual(n);
    }
    setNueva(null);
    setErrorNueva("");
  };

  const sacar = () => {
    const resto = nombres.filter((c) => c !== actual);
    setNombres(resto);
    setActual(resto[0] ?? "");
  };

  return (
    <div className="grid gap-8">
      <label className="block font-semibold">
        Valor general
        <input type="hidden" name="comuna" value="Otra comuna" />
        <InputPesos name="valor" defaultValue={general} placeholder="Ej. 15.000" className={`${entrada} max-w-sm`} />
        <span className="mt-1.5 block max-w-prose text-[0.9375rem] font-normal text-cacao-suave">
          Se cobra en cualquier comuna que no esté en la lista de abajo. Vacío: sin valor para otras comunas.
        </span>
      </label>

      {/* Todas las comunas viajan al guardar, no solo la que se está viendo. */}
      <div hidden>
        {nombres.map((c) => (
          <span key={c}>
            <input type="hidden" name="comuna" value={c} />
            <input type="hidden" name="valor" value={datos[c] ?? ""} />
          </span>
        ))}
      </div>

      <div className="grid gap-5">
        <div className="grid gap-5 sm:grid-cols-[1fr_14rem]">
          <label className="block font-semibold">
            Comuna
            <select value={actual} onChange={(e) => setActual(e.target.value)} disabled={nombres.length === 0} className={entrada}>
              {nombres.map((c) => (
                <option key={c} value={c}>
                  {(datos[c] ?? "").trim() ? c : `${c} (sin valor)`}
                </option>
              ))}
            </select>
          </label>
          <label className="block font-semibold">
            Valor
            <InputPesos
              value={actual ? (datos[actual] ?? "") : ""}
              onChange={(d) => setDatos((x) => ({ ...x, [actual]: d }))}
              disabled={!actual}
              placeholder="Ej. 8.000"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-start gap-3">
          {nueva === null ? (
            <button
              type="button"
              onClick={() => setNueva("")}
              className="min-h-11 rounded-full border-2 border-dashed border-frambuesa px-5 font-bold text-frambuesa-oscuro hover:bg-rosa focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-frambuesa-oscuro"
            >
              + Agregar comuna
            </button>
          ) : (
            <div className="flex flex-wrap items-start gap-3">
              <label className="block text-[0.9375rem] font-semibold">
                Nombre de la comuna
                <input
                  autoFocus
                  value={nueva}
                  onChange={(e) => setNueva(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      agregar();
                    }
                    if (e.key === "Escape") setNueva(null);
                  }}
                  maxLength={40}
                  className={`${entrada} w-64`}
                />
                {errorNueva && <span className="mt-1 block font-bold text-frambuesa-oscuro">{errorNueva}</span>}
              </label>
              <button type="button" onClick={agregar} className="btn mt-7 justify-center">
                Agregar
              </button>
              <button
                type="button"
                onClick={() => {
                  setNueva(null);
                  setErrorNueva("");
                }}
                className="mt-7 inline-flex min-h-12 items-center rounded-full border-2 border-frambuesa px-6 font-bold text-frambuesa-oscuro hover:bg-rosa"
              >
                Cancelar
              </button>
            </div>
          )}
          {actual && nueva === null && (
            <button type="button" onClick={sacar} className="min-h-11 rounded-full px-5 font-bold text-frambuesa-oscuro underline underline-offset-4 hover:bg-rosa">
              Quitar {actual} de la lista
            </button>
          )}
        </div>
      </div>

      <div>
        <p className="font-semibold">Valores actuales</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {nombres.map((c) => {
            const v = (datos[c] ?? "").trim();
            return (
              <li key={c}>
                <button
                  type="button"
                  onClick={() => setActual(c)}
                  aria-current={c === actual}
                  className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border px-3.5 text-left hover:bg-rosa focus-visible:outline-2 focus-visible:outline-frambuesa-oscuro ${c === actual ? "border-frambuesa bg-rosa" : "border-cacao/30 bg-white"}`}
                >
                  <span className="font-semibold">{c}</span>
                  <span className={v ? "text-cacao" : "font-bold text-frambuesa-oscuro"}>{v ? clp(v) : "Sin valor"}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <p role="status" className="mt-3 min-h-6 text-[0.9375rem] text-cacao-suave">
          {cambios > 0 ? `Tienes cambios sin guardar en ${cambios} ${cambios === 1 ? "comuna" : "comunas"}. ` : ""}
          {sinValor.length > 0 ? `Falta el valor de: ${sinValor.join(", ")}.` : ""}
        </p>
      </div>
    </div>
  );
}
