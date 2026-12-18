"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Menú desplegable del navbar bajo 1024 px: se cierra al elegir un enlace, con Escape o al tocar fuera.
export function MenuMovil({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const cerrar = () => {
    if (ref.current) ref.current.open = false;
  };

  useEffect(() => {
    const fuera = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) cerrar();
    };
    document.addEventListener("pointerdown", fuera);
    return () => document.removeEventListener("pointerdown", fuera);
  }, []);

  return (
    <details
      ref={ref}
      className="group relative lg:hidden"
      onClick={(e) => (e.target as HTMLElement).closest("a") && cerrar()}
      onKeyDown={(e) => {
        if (e.key !== "Escape") return;
        cerrar();
        ref.current?.querySelector("summary")?.focus();
      }}
    >
      {children}
    </details>
  );
}
