"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Enlace = { href: string; texto: string; icono: "inicio" | "productos" | "usuarios" | "cuenta" };

const trazos: Record<Enlace["icono"], string[]> = {
  inicio: ["M3 11l9-8 9 8", "M5 10v10h14V10", "M10 20v-6h4v6"],
  productos: ["M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z", "M3 6h18", "M16 10a4 4 0 0 1-8 0"],
  usuarios: ["M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2", "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8", "M23 21v-2a4 4 0 0 0-3-3.87", "M16 3.13a4 4 0 0 1 0 7.75"],
  cuenta: ["M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2", "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8"],
};

function Icono({ nombre }: { nombre: Enlace["icono"] }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {trazos[nombre].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

// En pantallas anchas los enlaces van en el encabezado; en celular se esconden tras el botón "Menú", que despliega un panel bajo el encabezado con los enlaces, el usuario y Salir.
export function NavPanel({
  enlaces,
  raiz,
  nombre,
  salir,
}: {
  enlaces: Enlace[];
  raiz: string;
  nombre: string;
  salir: () => void | Promise<void>;
}) {
  const ruta = usePathname();
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const activo = (href: string) => (href === raiz ? ruta === raiz : ruta === href || ruta.startsWith(`${href}/`));

  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: PointerEvent) => {
      if (caja.current && !caja.current.contains(e.target as Node)) setAbierto(false);
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setAbierto(false);
      caja.current?.querySelector("button")?.focus();
    };
    document.addEventListener("pointerdown", fuera);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", fuera);
      document.removeEventListener("keydown", tecla);
    };
  }, [abierto]);

  return (
    <>
      <nav aria-label="Panel" className="hidden flex-1 gap-x-5 sm:flex">
        {enlaces.map((e) => (
          <Link
            key={e.href}
            href={e.href}
            aria-current={activo(e.href) ? "page" : undefined}
            className="inline-flex min-h-11 items-center font-bold hover:underline aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8"
          >
            {e.texto}
          </Link>
        ))}
      </nav>

      <span className="hidden min-w-0 truncate text-sm text-white/90 sm:ml-0 sm:block" title={nombre}>
        {nombre}
      </span>
      <form action={salir} className="hidden shrink-0 sm:block">
        <button type="submit" className="inline-flex min-h-11 items-center rounded-full border border-white/60 px-4 font-bold">
          Salir
        </button>
      </form>

      <div ref={caja} className="ml-auto flex min-w-0 items-center gap-3 sm:hidden">
        <span className="min-w-0 truncate text-sm text-white/90" title={nombre}>
          {nombre}
        </span>
        <button
          type="button"
          aria-expanded={abierto}
          aria-controls="menu-panel"
          onClick={() => setAbierto((a) => !a)}
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border border-white/60 px-4 font-bold"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden="true">
            {abierto ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
          Menú
        </button>

        {abierto && (
          <nav id="menu-panel" aria-label="Panel" className="absolute inset-x-0 top-full z-30 border-t border-white/25 bg-white text-cacao shadow-[0_12px_0_-4px_rgb(0_0_0/0.12)]">
            <ul className="mx-auto max-w-md px-2 py-2">
              {enlaces.map((e) => (
                <li key={e.href}>
                  <Link
                    href={e.href}
                    onClick={() => setAbierto(false)}
                    aria-current={activo(e.href) ? "page" : undefined}
                    className="flex min-h-14 items-center gap-3 rounded-xl px-4 text-lg font-bold aria-[current=page]:bg-rosa aria-[current=page]:text-frambuesa-oscuro"
                  >
                    <Icono nombre={e.icono} />
                    {e.texto}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mx-auto flex max-w-md items-center justify-between gap-3 border-t border-linea px-6 py-3">
              <span className="min-w-0 truncate text-cacao-suave">
                Sesión de <strong className="text-cacao">{nombre}</strong>
              </span>
              <form action={salir} className="shrink-0">
                <button type="submit" className="inline-flex min-h-11 items-center rounded-full border border-frambuesa px-5 font-bold text-frambuesa-oscuro">
                  Salir
                </button>
              </form>
            </div>
          </nav>
        )}
      </div>
    </>
  );
}
