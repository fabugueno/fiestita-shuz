"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { videosHero } from "@/content/site";
import { BotonWsp } from "@/components/BotonWsp";

const RESPALDO_MS = 8000;
const DURACION_MAX = 12;
const MQ = "(prefers-reduced-motion: reduce)";

function suscribir(cb: () => void) {
  const mq = window.matchMedia(MQ);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function HeroVideo() {
  const refs = useRef<(HTMLVideoElement | null)[]>([]);
  const [activo, setActivo] = useState(0);
  // clips que no terminarán a tiempo (error o más de 12 s): avanzan con temporizador
  const [conRespaldo, setConRespaldo] = useState<number[]>([]);

  // Con movimiento reducido los videos no se reproducen solos: queda el primer cuadro.
  const reducido = useSyncExternalStore(
    suscribir,
    () => window.matchMedia(MQ).matches,
    () => false,
  );
  const n = videosHero.length;
  const necesitaRespaldo = conRespaldo.includes(activo);
  const siguiente = () => setActivo((a) => (a + 1) % n);

  useEffect(() => {
    refs.current.forEach((v, i) => {
      if (!v) return;
      if (i === activo && !reducido) {
        v.play().catch(() => {});
      } else {
        v.pause();
        if (i !== activo) v.currentTime = 0;
      }
    });
  }, [activo, reducido]);

  useEffect(() => {
    if (reducido || !necesitaRespaldo) return;
    const t = setTimeout(() => setActivo((a) => (a + 1) % n), RESPALDO_MS);
    return () => clearTimeout(t);
  }, [activo, reducido, necesitaRespaldo, n]);

  const marcarRespaldo = (i: number) => setConRespaldo((l) => (l.includes(i) ? l : [...l, i]));

  return (
    <section
      id="hero"
      aria-labelledby="hero-t"
      className="oscuro relative isolate flex min-h-[78svh] flex-col justify-end overflow-hidden bg-cacao text-crema lg:min-h-[86svh]"
    >
      {videosHero.map((v, i) => (
        <video
          key={v.id}
          ref={(el) => {
            refs.current[i] = el;
          }}
          className={`absolute inset-0 -z-20 size-full object-cover transition-opacity duration-700 motion-reduce:transition-none ${
            i === activo ? "opacity-100" : "opacity-0"
          }`}
          muted
          playsInline
          preload={i === 0 ? "auto" : "metadata"}
          poster={v.poster}
          aria-hidden="true"
          tabIndex={-1}
          onEnded={() => i === activo && siguiente()}
          onError={() => marcarRespaldo(i)}
          onLoadedMetadata={(e) => {
            if (e.currentTarget.duration > DURACION_MAX) marcarRespaldo(i);
          }}
        >
          <source src={v.src} type="video/mp4" />
        </video>
      ))}

      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-t from-cacao/90 via-cacao/55 to-cacao/20"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 hidden bg-gradient-to-r from-cacao/60 to-transparent lg:block"
      />

      <div className="relative mx-auto w-full max-w-6xl px-4 pt-32 pb-12 sm:px-6 sm:pb-16">
        <h1 id="hero-t" className="titulo max-w-3xl text-[2.6rem] sm:text-6xl lg:text-7xl">
          Carritos y máquinas de dulces para tu fiesta
        </h1>
        <p className="mt-4 max-w-xl text-lg text-crema/90 sm:text-xl">
          Llegamos, montamos y atendemos a tus invitados durante 3 horas, en el Valle de Aconcagua.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <BotonWsp />
          <a href="#arma" className="btn btn-claro">
            Arma tu fiesta
          </a>
        </div>
        <p className="mt-8 text-xs text-crema/80">Videos referenciales</p>
      </div>
    </section>
  );
}
