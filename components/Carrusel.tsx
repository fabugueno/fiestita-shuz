"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { fotosProducto } from "@/content/fotos";
import { sitio } from "@/content/site";
import type { ProductoPublico } from "@/lib/catalogo";
import { enlaceWhatsApp, mensajeFiesta } from "@/lib/whatsapp";

const INTERVALO = 10000;

// Distancia más corta entre el producto i y el activo, dando la vuelta (el carrusel es circular).
function distancia(i: number, activo: number, total: number) {
  let d = (i - activo) % total;
  if (d > total / 2) d -= total;
  if (d < -total / 2) d += total;
  return d;
}

const flecha =
  "grid size-12 cursor-pointer place-items-center rounded-full bg-crema text-frambuesa-oscuro shadow-md shadow-frambuesa-oscuro/15 transition-colors hover:bg-white";

const consulta = "(prefers-reduced-motion: reduce)";
const suscribir = (cb: () => void) => {
  const m = window.matchMedia(consulta);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

export function Carrusel({ productos }: { productos: ProductoPublico[] }) {
  const total = productos.length;
  const [activo, setActivo] = useState(0);
  const [encima, setEncima] = useState(false);
  const [manual, setManual] = useState(false);
  const [toque, setToque] = useState<number | null>(null);
  const region = useRef<HTMLDivElement>(null);
  const reducido = useSyncExternalStore(suscribir, () => window.matchMedia(consulta).matches, () => false);

  const ir = (paso: number) => {
    setManual(true);
    setActivo((a) => (a + paso + total) % total);
  };

  useEffect(() => {
    if (reducido || encima || total === 0) return;
    const t = setInterval(() => {
      setManual(false);
      setActivo((a) => (a + 1) % total);
    }, INTERVALO);
    return () => clearInterval(t);
  }, [reducido, encima, total]);

  if (total === 0) return null;
  const actual = productos[activo] ?? productos[0];

  return (
    <section
      id="carta"
      aria-labelledby="carta-t"
      className="relative scroll-mt-24 overflow-x-clip bg-rosa pt-24 pb-20 sm:pt-32 sm:pb-28"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") ir(-1);
        else if (e.key === "ArrowRight") ir(1);
      }}
      onMouseEnter={() => setEncima(true)}
      onMouseLeave={() => setEncima(false)}
      onFocus={() => setEncima(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setEncima(false)}
    >
      {/* Toldo del carrito: las rayas de las cajas de palomitas marcan el inicio de la carta */}
      <div aria-hidden="true" className="toldo absolute inset-x-0 top-0 h-4 sm:h-5" />
      <div className="mx-auto max-w-6xl px-4 text-center sm:px-6">
        <h2 id="carta-t" className="titulo text-4xl text-frambuesa sm:text-5xl lg:text-6xl">
          Nuestra carta
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-cacao-suave">
          Mira cada producto con las flechas o deslizando. Combina los que quieras en una misma fiesta.
        </p>
      </div>

      <div
        id="productos"
        ref={region}
        tabIndex={-1}
        aria-roledescription="carrusel"
        aria-label="Productos. Usa las flechas para cambiar de producto."
        className="mt-12 scroll-mt-28 outline-offset-8"
      >
        {/* Todas las tarjetas en la misma celda; el desplazamiento depende de su distancia al activo */}
        <div
          className="grid touch-pan-y justify-items-center"
          onTouchStart={(e) => setToque(e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (toque === null) return;
            const dx = e.changedTouches[0].clientX - toque;
            if (Math.abs(dx) > 40) ir(dx < 0 ? 1 : -1);
            setToque(null);
          }}
        >
          {productos.map((p, i) => {
            const d = distancia(i, activo, total);
            const centro = d === 0;
            const visible = Math.abs(d) <= 2;
            const foto = fotosProducto[p.id];
            return (
              <div
                key={p.id}
                role="group"
                aria-roledescription="producto"
                aria-label={`${i + 1} de ${total}: ${p.nombre}`}
                aria-hidden={visible ? undefined : true}
                inert={!visible}
                style={{
                  transform: `translateX(${d * 85}%) scale(${centro ? 1 : 0.8})`,
                  opacity: visible ? (centro ? 1 : Math.abs(d) === 1 ? 0.75 : 0.35) : 0,
                  zIndex: 10 - Math.abs(d),
                }}
                className={`col-start-1 row-start-1 w-[62vw] max-w-[18rem] transition-[transform,opacity] duration-500 ease-out sm:w-[17rem] lg:w-[18rem] ${
                  visible ? "" : "pointer-events-none"
                }`}
              >
                <div
                  className={`relative aspect-square overflow-hidden rounded-full bg-crema ${
                    centro
                      ? "ring-[6px] ring-crema shadow-[10px_10px_0_var(--color-frambuesa)]"
                      : "shadow-lg shadow-frambuesa-oscuro/15"
                  }`}
                >
                  {p.fotoUrl ? (
                    <Image
                      src={p.fotoUrl}
                      alt={centro ? `Foto de ${p.nombre}` : ""}
                      fill
                      sizes="(min-width: 640px) 288px, 62vw"
                      className="object-cover"
                    />
                  ) : (
                    foto && (
                      <Image
                        src={foto.src}
                        alt={centro ? foto.alt : ""}
                        fill
                        placeholder="blur"
                        sizes="(min-width: 640px) 288px, 62vw"
                        className="object-cover"
                      />
                    )
                  )}
                  {!centro && visible && (
                    <button
                      type="button"
                      aria-label={`Ver ${p.nombre}`}
                      onClick={() => {
                        setManual(true);
                        setActivo(i);
                        // el botón desaparece al volverse activo: el foco pasa a la región para no perderse
                        region.current?.focus({ preventScroll: true });
                      }}
                      className="absolute inset-0 cursor-pointer rounded-full"
                    />
                  )}
                </div>
                {/* El texto existe en todas las tarjetas (oculto fuera del centro): así la altura la fija la más larga y la sección no salta */}
                <div
                  aria-hidden={centro ? undefined : true}
                  inert={!centro}
                  className={`mt-8 text-center transition-opacity duration-300 ${centro ? "opacity-100" : "opacity-0"}`}
                >
                    <h3 className="titulo text-4xl text-frambuesa-oscuro">{p.nombre}</h3>
                    <p className="mt-1 text-cacao-suave">{p.descripcion}</p>
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
                      <Link href={`/productos/${p.id}`} className="btn">
                        Ver {p.variantes ? "opciones" : "detalle"}
                        <span className="sr-only"> de {p.nombre}</span>
                      </Link>
                      <a
                        href={enlaceWhatsApp(sitio.whatsapp, mensajeFiesta({ servicios: [p.nombre] }, sitio.mensaje))}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center font-bold text-frambuesa-oscuro underline underline-offset-4"
                      >
                        Cotizar<span className="sr-only"> {p.nombre}</span>
                      </a>
                    </div>
                </div>
              </div>
            );
          })}
        </div>

        <p aria-live={manual ? "polite" : "off"} className="sr-only">
          {`${actual.nombre}, ${Math.min(activo, total - 1) + 1} de ${total}`}
        </p>

        <div className="mt-8 flex items-center justify-center gap-4">
          <button type="button" onClick={() => ir(-1)} aria-label="Producto anterior" className={flecha}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m15 5-7 7 7 7" />
            </svg>
          </button>
          <div aria-hidden="true" className="flex gap-2">
            {productos.map((p, i) => (
              <span key={p.id} className={`size-2.5 rounded-full ${i === activo ? "bg-frambuesa" : "bg-frambuesa/25"}`} />
            ))}
          </div>
          <button type="button" onClick={() => ir(1)} aria-label="Producto siguiente" className={flecha}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m9 5 7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
