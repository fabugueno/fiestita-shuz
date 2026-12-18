import Image from "next/image";
import type { ReactNode } from "react";
import logo from "@/content/fotos/logo-256.png";

// Marco de las pantallas sin sesión (ingresar, recuperar, restablecer).
export function Tarjeta({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl shadow-frambuesa-oscuro/10 sm:p-9">
        <Image src={logo} alt="Fiestitas Shuz" className="mx-auto size-16" />
        <h1 className="titulo mt-4 text-center text-3xl text-frambuesa">{titulo}</h1>
        <div className="mt-7">{children}</div>
      </div>
    </main>
  );
}
