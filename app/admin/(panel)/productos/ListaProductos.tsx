"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Formulario } from "../../ui";
import { alternarActivo, ordenarProductos } from "./acciones";

export type FilaProducto = {
  id: string;
  nombre: string;
  detalle: string;
  activo: boolean;
  href: string;
  foto: string | StaticImageData | null;
};

// Punto de estado: verde si se ve en el sitio, rojo si está oculto. El pulso se apaga con "reducir movimiento".
function Estado({ activo }: { activo: boolean }) {
  const color = activo ? "bg-activo" : "bg-inactivo";
  return (
    <p className="flex items-center gap-2.5 text-[0.9375rem] font-bold">
      <span className="relative flex size-3 shrink-0" aria-hidden="true">
        <span className={`absolute inline-flex size-full rounded-full opacity-60 motion-safe:animate-ping ${color}`} />
        <span className={`relative inline-flex size-3 rounded-full ${color}`} />
      </span>
      {activo ? "Visible en el sitio" : "Oculto"}
    </p>
  );
}

const mover = (ids: string[], desde: number, hasta: number) => {
  const copia = [...ids];
  const [id] = copia.splice(desde, 1);
  copia.splice(hasta, 0, id);
  return copia;
};

// Reordena los productos de una línea arrastrando el asa (mouse o dedo) o con las flechas del teclado.
// Portado de lista-ordenable.tsx de SmartVoting_ERP: la fila sigue al puntero, las demás se deslizan (FLIP) y el orden se guarda solo.
export function ListaProductos({ lineaId, filas }: { lineaId: string; filas: FilaProducto[] }) {
  const [orden, setOrden] = useState(() => filas.map((f) => f.id));
  const [arrastrando, setArrastrando] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState("");
  const lista = useRef<HTMLUListElement>(null);
  const elementos = useRef(new Map<string, HTMLLIElement>());
  const ordenInicial = useRef<string[]>([]);
  // Posición en la lista (offsetTop, que no cambia con transform) de cada fila en el último render.
  const posiciones = useRef(new Map<string, number>());
  // Dónde se tomó la fila: puntero y posición de la fila en ese momento.
  const toma = useRef({ punteroY: 0, punteroActual: 0, filaY: 0 });
  const porId = new Map(filas.map((f) => [f.id, f]));

  const sinAnimacion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Arriba de la fila tomada, sin salirse de la lista: entre el borde de la primera fila y el de la última.
  const topeFila = (el: HTMLLIElement) => {
    const filas = lista.current?.children;
    if (!filas?.length) return toma.current.filaY + toma.current.punteroActual - toma.current.punteroY;
    const primera = filas[0] as HTMLElement;
    const ultima = filas[filas.length - 1] as HTMLElement;
    const libre = toma.current.filaY + (toma.current.punteroActual - toma.current.punteroY);
    return Math.min(Math.max(libre, primera.offsetTop), ultima.offsetTop + ultima.offsetHeight - el.offsetHeight);
  };

  // La fila tomada sigue al puntero (sin salirse de la lista): se desplaza lo que movió el puntero menos lo que ya se movió su lugar en la lista.
  const seguirPuntero = (id: string) => {
    const el = elementos.current.get(id);
    if (!el) return;
    el.style.transition = "none";
    el.style.transform = `translateY(${topeFila(el) - el.offsetTop}px) scale(1.02)`;
  };

  // FLIP: tras reordenar, cada fila parte desde donde estaba y se desliza a su nuevo lugar.
  useLayoutEffect(() => {
    const animar = !sinAnimacion();
    for (const [id, el] of elementos.current) {
      const antes = posiciones.current.get(id);
      const ahora = el.offsetTop;
      posiciones.current.set(id, ahora);
      if (id === arrastrando) {
        seguirPuntero(id);
      } else if (animar && antes !== undefined && antes !== ahora) {
        el.style.transition = "none";
        el.style.transform = `translateY(${antes - ahora}px)`;
        el.getBoundingClientRect(); // fuerza al navegador a aplicar el punto de partida antes de animar
        el.style.transition = "transform 200ms ease";
        el.style.transform = "";
      }
    }
  });

  const guardar = async (nuevo: string[], anterior: string[]) => {
    setError(null);
    try {
      const r = await ordenarProductos(lineaId, nuevo);
      if (r?.error) {
        setOrden(anterior);
        setError(r.error);
      }
    } catch {
      setOrden(anterior);
      setError("No se pudo guardar el orden.");
    }
  };

  // Arrastre en curso: la fila y el orden vigente. En refs porque los escuchan listeners de la ventana.
  // Se escucha en la ventana y no en el asa: al reordenar, React mueve la fila en el DOM y el navegador suelta la
  // captura del puntero; desde ahí el asa dejaría de recibir el movimiento y el soltar.
  const arrastre = useRef<{ id: string; orden: string[]; terminar: () => void } | null>(null);
  // Si la lista se desmonta en pleno arrastre (refresh del servidor), se quitan los listeners.
  useEffect(() => () => arrastre.current?.terminar(), []);

  const alPresionar = (e: React.PointerEvent<HTMLButtonElement>, id: string) => {
    if (arrastre.current || e.button !== 0) return;
    // Sin selección de texto ni arrastre nativo mientras se mueve la fila.
    e.preventDefault();
    ordenInicial.current = orden;
    toma.current = { punteroY: e.clientY, punteroActual: e.clientY, filaY: elementos.current.get(id)?.offsetTop ?? 0 };
    const puntero = e.pointerId;
    const alMover = (ev: PointerEvent) => {
      if (ev.pointerId !== puntero) return;
      // Se soltó fuera de la ventana sin que llegara el pointerup: al volver, el puntero ya no tiene botón presionado.
      if (ev.pointerType === "mouse" && ev.buttons === 0) return soltar();
      moverA(ev.clientY);
    };
    const alSoltarPuntero = (ev: PointerEvent) => {
      if (ev.pointerId === puntero) soltar();
    };
    const alPerderFoco = () => soltar();
    window.addEventListener("pointermove", alMover);
    window.addEventListener("pointerup", alSoltarPuntero);
    window.addEventListener("pointercancel", alSoltarPuntero);
    window.addEventListener("blur", alPerderFoco);
    arrastre.current = {
      id,
      orden,
      terminar: () => {
        window.removeEventListener("pointermove", alMover);
        window.removeEventListener("pointerup", alSoltarPuntero);
        window.removeEventListener("pointercancel", alSoltarPuntero);
        window.removeEventListener("blur", alPerderFoco);
        arrastre.current = null;
      },
    };
    setArrastrando(id);
  };

  const moverA = (punteroY: number) => {
    const a = arrastre.current;
    if (!a) return;
    toma.current.punteroActual = punteroY;
    seguirPuntero(a.id);
    // La nueva posición es cuántas de las otras filas tienen su centro por encima del centro de la tomada.
    // Se mide con offsetTop y no con getBoundingClientRect, que incluye la animación en curso y haría temblar el orden.
    const tomada = elementos.current.get(a.id);
    if (!tomada) return;
    // Sin tope: arrastrar más allá del borde de la lista equivale a dejarla en el extremo (la fila se ve limitada, el orden no).
    const centroTomada = toma.current.filaY + (punteroY - toma.current.punteroY) + tomada.offsetHeight / 2;
    const hasta = a.orden.filter((id) => {
      const el = elementos.current.get(id);
      return id !== a.id && el !== undefined && el.offsetTop + el.offsetHeight / 2 < centroTomada;
    }).length;
    const desde = a.orden.indexOf(a.id);
    if (hasta !== desde) {
      a.orden = mover(a.orden, desde, hasta);
      setOrden(a.orden);
    }
  };

  const soltar = () => {
    const a = arrastre.current;
    if (!a) return;
    a.terminar();
    // La fila vuelve suavemente desde donde quedó el puntero a su lugar en la lista.
    const el = elementos.current.get(a.id);
    if (el) {
      el.style.transition = sinAnimacion() ? "none" : "transform 200ms ease";
      el.style.transform = "";
    }
    setArrastrando(null);
    if (a.orden.join() !== ordenInicial.current.join()) {
      setAviso(`${porId.get(a.id)?.nombre} quedó en la posición ${a.orden.indexOf(a.id) + 1} de ${a.orden.length}`);
      guardar(a.orden, ordenInicial.current);
    }
  };

  // Con el teclado se guarda una vez, cuando se deja de mover la fila, y no en cada flecha:
  // así varias pulsaciones son una sola petición y no pueden llegar desordenadas.
  const pendiente = useRef<{ temporizador: ReturnType<typeof setTimeout>; enviar: () => void; anterior: string[] } | null>(null);
  useEffect(
    () => () => {
      // Si se sale de la página antes de que se cumpla la espera, se guarda igual.
      if (pendiente.current) {
        clearTimeout(pendiente.current.temporizador);
        pendiente.current.enviar();
      }
    },
    [],
  );

  const alTeclear = (e: React.KeyboardEvent<HTMLButtonElement>, id: string) => {
    const desde = orden.indexOf(id);
    const hasta = e.key === "ArrowUp" ? desde - 1 : e.key === "ArrowDown" ? desde + 1 : null;
    if (hasta === null || hasta < 0 || hasta >= orden.length) return;
    e.preventDefault();
    const nuevo = mover(orden, desde, hasta);
    setOrden(nuevo);
    setAviso(`${porId.get(id)?.nombre} quedó en la posición ${hasta + 1} de ${orden.length}`);

    // El orden al que volver si falla es el de antes de la primera flecha de esta serie.
    const anterior = pendiente.current?.anterior ?? orden;
    if (pendiente.current) clearTimeout(pendiente.current.temporizador);
    const enviar = () => {
      pendiente.current = null;
      if (nuevo.join() !== anterior.join()) guardar(nuevo, anterior);
    };
    pendiente.current = { temporizador: setTimeout(enviar, 600), enviar, anterior };
  };

  return (
    <div>
      {error && (
        <p role="alert" className="mb-2 font-bold text-frambuesa-oscuro">
          {error}
        </p>
      )}
      <p aria-live="polite" className="sr-only">
        {aviso}
      </p>
      <ul ref={lista} className="flex flex-col gap-2">
        {orden.map((id) => {
          const p = porId.get(id);
          if (!p) return null;
          const activo = arrastrando === id;
          return (
            <li
              key={id}
              ref={(el) => {
                if (el) elementos.current.set(id, el);
                else elementos.current.delete(id);
              }}
              // relative + z-10: la fila tomada pasa por encima de las demás. select-none: arrastrar no selecciona texto.
              className={`relative flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border bg-white py-2 pr-3 pl-1 sm:gap-x-4 ${activo ? "z-10 border-frambuesa shadow-xl ring-2 ring-frambuesa/20 select-none" : "border-linea"}`}
            >
              <button
                type="button"
                disabled={orden.length < 2}
                onPointerDown={(e) => alPresionar(e, id)}
                onKeyDown={(e) => alTeclear(e, id)}
                aria-label={`Reordenar ${p.nombre}. Usa las flechas arriba y abajo.`}
                title="Arrastra para reordenar"
                // touch-none: en celular el dedo arrastra la fila en vez de desplazar la página.
                className={`grid size-11 shrink-0 touch-none place-items-center rounded-lg text-cacao-suave hover:bg-rosa focus-visible:outline-2 focus-visible:outline-frambuesa-oscuro disabled:cursor-not-allowed disabled:opacity-40 ${activo ? "cursor-grabbing" : "cursor-grab"}`}
              >
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
                  {[7, 12, 17].flatMap((y) => [9, 15].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" />))}
                </svg>
              </button>

            <span className="relative size-12 shrink-0 overflow-hidden rounded-full bg-rosa">
              {p.foto && <Image src={p.foto} alt="" fill sizes="48px" className="object-cover" />}
            </span>

            <div className="min-w-0 flex-1">
              <p className="font-bold">
                <Link href={p.href} className="underline decoration-frambuesa/40 underline-offset-4 hover:decoration-frambuesa">
                  {p.nombre}
                </Link>
              </p>
              <p className="text-[0.9375rem] text-cacao-suave">{p.detalle}</p>
              <div className="mt-1.5 sm:hidden">
                <Estado activo={p.activo} />
              </div>
            </div>

            <div className="flex w-full items-center justify-end gap-3 pb-1 sm:w-auto sm:pb-0">
              <div className="hidden sm:block">
                <Estado activo={p.activo} />
              </div>
              <div className="flex shrink-0 gap-2">
                <Formulario accion={alternarActivo} boton={p.activo ? "Ocultar" : "Mostrar"} variante="suave" className="grid">
                  <input type="hidden" name="id" value={p.id} />
                </Formulario>
                <Link href={p.href} className="inline-flex min-h-11 items-center rounded-full bg-frambuesa px-5 text-[0.9375rem] font-bold text-white hover:bg-frambuesa-oscuro">
                  Editar
                </Link>
              </div>
            </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
