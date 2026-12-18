"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { entrada } from "../../estilos";
import { InputPesos } from "./InputPesos";

export type VarianteEditable = { id: string; nombre: string; precio: number | null; descripcionLarga: string; fotoUrl: string | null };
type Fila = VarianteEditable & { key: string };

function Panel({
  fila,
  visible,
  nombre,
  alNombre,
  alQuitar,
  fotoBase,
  textoBase,
  idPanel,
  idTab,
}: {
  fila: Fila;
  visible: boolean;
  nombre: string;
  alNombre: (v: string) => void;
  alQuitar: () => void;
  fotoBase: string | StaticImageData | null;
  textoBase: string;
  idPanel: string;
  idTab: string;
}) {
  const entradaArchivo = useRef<HTMLInputElement>(null);
  const [archivo, setArchivo] = useState<{ nombre: string; url: string } | null>(null);
  const [quitarFoto, setQuitarFoto] = useState(false);
  useEffect(() => () => { if (archivo) URL.revokeObjectURL(archivo.url); }, [archivo]);
  const propia = !!fila.fotoUrl && !quitarFoto;
  const src = archivo?.url ?? (propia ? fila.fotoUrl : fotoBase);

  return (
    <div role="tabpanel" id={idPanel} aria-labelledby={idTab} hidden={!visible} className="mt-6 grid gap-8 md:grid-cols-[16rem_1fr]">
      <input type="hidden" name="v_id" value={fila.id} />
      <input type="hidden" name="v_quitar" value={quitarFoto ? "1" : "0"} />

      <div className="grid max-w-64 content-start gap-3">
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-rosa">
          {src ? (
            <Image src={src} alt="" fill sizes="16rem" unoptimized={!!archivo} className="object-cover" />
          ) : (
            <p className="grid h-full place-items-center p-4 text-center text-[0.9375rem] text-cacao-suave">Sin imagen todavía</p>
          )}
        </div>
        <input
          ref={entradaArchivo}
          name="v_foto"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          tabIndex={-1}
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            setArchivo(f ? { nombre: f.name, url: URL.createObjectURL(f) } : null);
            if (f) setQuitarFoto(false);
          }}
        />
        <button type="button" onClick={() => entradaArchivo.current?.click()} className="btn justify-center">
          Cambiar imagen
        </button>
        <p className="min-h-11 break-words rounded-xl border border-cacao/55 bg-white px-3.5 py-2.5 text-[0.9375rem] text-cacao-suave">
          {archivo ? archivo.nombre : "Ningún archivo elegido"}
        </p>
        <p className="text-sm text-cacao-suave">
          {archivo ? "Se guarda al pulsar Guardar cambios. " : ""}
          {propia || archivo ? "JPG, PNG o WebP de hasta 4 MB." : "Sin foto propia, la ficha usa la del producto. JPG, PNG o WebP de hasta 4 MB."}
        </p>
        {fila.fotoUrl && (
          <label className="flex min-h-11 items-center gap-3 font-semibold">
            <input type="checkbox" checked={quitarFoto} onChange={(e) => setQuitarFoto(e.target.checked)} className="size-5 accent-frambuesa" />
            Quitar la foto propia
          </label>
        )}
      </div>

      <div className="grid content-start gap-5">
        <label className="block font-semibold">
          Nombre
          <input name="v_nombre" value={nombre} onChange={(e) => alNombre(e.target.value)} maxLength={60} className={entrada} />
        </label>
        <label className="block font-semibold">
          Precio propio
          <InputPesos name="v_precio" defaultValue={fila.precio ?? ""} placeholder="Vacío: usa el precio del producto" />
          <span className="mt-1.5 block text-[0.9375rem] font-normal text-cacao-suave">Solo para cotizaciones internas: no se muestra en el sitio.</span>
        </label>
        <div className="grid">
          <label htmlFor={`${idPanel}-desc`} className="font-semibold">
            Descripción larga
          </label>
          <textarea
            id={`${idPanel}-desc`}
            name="v_desc"
            defaultValue={fila.descripcionLarga || textoBase}
            maxLength={2000}
            rows={6}
            className={`${entrada} h-40 resize-none py-3`}
          />
          <span className="mt-1.5 text-[0.9375rem] text-cacao-suave">Si no la cambias, la ficha usa la descripción del producto.</span>
        </div>
        <div>
          <button
            type="button"
            onClick={alQuitar}
            className="inline-flex min-h-11 items-center rounded-full border-2 border-frambuesa px-5 font-bold text-frambuesa-oscuro hover:bg-rosa"
          >
            Quitar esta variante
          </button>
        </div>
      </div>
    </div>
  );
}

// Una variante a la vez: se elige en la fila de arriba y se edita en el panel de abajo. Todo viaja en el mismo formulario.
export function EditorVariantes({
  inicial,
  titulo: tituloInicial,
  fotoBase,
  textoBase,
}: {
  inicial: VarianteEditable[];
  titulo: string;
  fotoBase: string | StaticImageData | null;
  textoBase: string;
}) {
  const base = useId();
  const contador = useRef(inicial.length);
  const [titulo, setTitulo] = useState(tituloInicial);
  const [filas, setFilas] = useState<Fila[]>(() => inicial.map((v, i) => ({ ...v, key: `v${i}` })));
  const [nombres, setNombres] = useState<Record<string, string>>(() => Object.fromEntries(inicial.map((v, i) => [`v${i}`, v.nombre])));
  const [elegida, setElegida] = useState<string | null>(filas[0]?.key ?? null);

  const agregar = () => {
    const key = `v${contador.current++}`;
    setFilas((l) => [...l, { key, id: "", nombre: "", precio: null, descripcionLarga: "", fotoUrl: null }]);
    setNombres((n) => ({ ...n, [key]: "" }));
    setElegida(key);
  };
  const quitar = (key: string) => {
    const resto = filas.filter((f) => f.key !== key);
    setFilas(resto);
    setElegida((e) => (e === key ? (resto[0]?.key ?? null) : e));
  };
  const alTeclear = (e: React.KeyboardEvent, i: number) => {
    const paso = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!paso) return;
    e.preventDefault();
    const sig = filas[(i + paso + filas.length) % filas.length];
    setElegida(sig.key);
    document.getElementById(`${base}-tab-${sig.key}`)?.focus();
  };

  return (
    <section aria-labelledby="var-t" className="grid gap-5 rounded-2xl bg-white p-6 sm:p-8">
      <div>
        <h2 id="var-t" className="titulo text-2xl">
          Variantes
        </h2>
        <p className="mt-1 max-w-prose text-[0.9375rem] text-cacao-suave">
          Por ejemplo, clásico e italiano, o los sabores de un helado. Cada una puede tener su propio precio, foto y descripción larga; lo que dejes vacío lo toma del producto.
        </p>
      </div>
      <label className="block font-semibold">
        Nombre del grupo
        <input name="varianteTitulo" value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={30} placeholder="Tipos" className={`${entrada} max-w-xs`} />
        <span className="mt-1.5 block max-w-prose text-[0.9375rem] font-normal text-cacao-suave">
          Es el título que ve el cliente sobre las opciones: Tipos, Sabores, Tamaños… Si lo dejas vacío y hay variantes, se usa &ldquo;Tipos&rdquo;. Si lo llenas y no cargas ninguna, la ficha
          invita a consultar por WhatsApp.
        </span>
      </label>

      <div>
        <div role="tablist" aria-label={titulo.trim() || "Tipos"} className="flex flex-wrap gap-2">
          {filas.map((f, i) => {
            const activa = f.key === elegida;
            return (
              <button
                key={f.key}
                type="button"
                role="tab"
                id={`${base}-tab-${f.key}`}
                aria-selected={activa}
                aria-controls={`${base}-panel-${f.key}`}
                tabIndex={activa ? 0 : -1}
                onClick={() => setElegida(f.key)}
                onKeyDown={(e) => alTeclear(e, i)}
                className={`min-h-11 rounded-full border-2 px-5 font-bold transition-colors focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-frambuesa-oscuro ${activa ? "border-frambuesa bg-frambuesa text-white" : "border-frambuesa bg-white text-frambuesa-oscuro hover:bg-rosa"}`}
              >
                {nombres[f.key]?.trim() || "Variante nueva"}
              </button>
            );
          })}
          <button
            type="button"
            onClick={agregar}
            className="min-h-11 rounded-full border-2 border-dashed border-frambuesa px-5 font-bold text-frambuesa-oscuro hover:bg-rosa focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-frambuesa-oscuro"
          >
            + Agregar variante
          </button>
        </div>
        {filas.length === 0 && <p className="mt-4 text-cacao-suave">Este producto no tiene variantes. Usa &ldquo;Agregar variante&rdquo; para crear la primera.</p>}
      </div>

      {/* Los paneles se montan siempre (aunque estén ocultos) para que todas las variantes viajen al guardar. */}
      {filas.map((f) => (
        <div key={f.key}>
          <Panel
            fila={f}
            visible={f.key === elegida}
            nombre={nombres[f.key] ?? ""}
            alNombre={(v) => setNombres((n) => ({ ...n, [f.key]: v }))}
            alQuitar={() => quitar(f.key)}
            fotoBase={fotoBase}
            textoBase={textoBase}
            idPanel={`${base}-panel-${f.key}`}
            idTab={`${base}-tab-${f.key}`}
          />
        </div>
      ))}
    </section>
  );
}
