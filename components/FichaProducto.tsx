"use client";

import Image, { type StaticImageData } from "next/image";
import { useState } from "react";
import type { ProductoPublico } from "@/lib/catalogo";
import { Variantes } from "./Variantes";

// Foto, textos y opciones de un producto. Al marcar una variante, la ficha muestra su foto y su descripción si las tiene.
export function FichaProducto({
  producto: p,
  lineaNombre,
  foto,
  textoBase,
  nombres,
}: {
  producto: ProductoPublico;
  lineaNombre: string;
  foto: { src: string | StaticImageData; alt: string } | null;
  textoBase: string;
  nombres: Record<string, string>;
}) {
  const [enfocada, setEnfocada] = useState<string | null>(null);
  const detalle = enfocada ? p.detallesVariantes?.[enfocada] : undefined;
  const src = detalle?.fotoUrl ?? foto?.src;
  const alt = detalle?.fotoUrl && enfocada ? `Foto de ${p.nombre}, ${enfocada}` : (foto?.alt ?? `Foto de ${p.nombre}`);
  const largo = detalle?.descripcionLarga ?? textoBase;

  return (
    <div className="mt-6 grid items-start gap-10 md:grid-cols-2 lg:gap-16">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-rosa">
        {src && (
          <Image
            key={typeof src === "string" ? src : src.src}
            src={src}
            alt={alt}
            fill
            preload
            placeholder={typeof src === "string" ? "empty" : "blur"}
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        )}
      </div>
      <div className="md:pt-4">
        <p className="font-bold text-frambuesa-oscuro">{lineaNombre}</p>
        <h1 id="producto-t" className="titulo mt-2 text-5xl text-frambuesa sm:text-6xl">
          {p.nombre}
        </h1>
        <p className="mt-5 max-w-prose text-lg">{p.descripcion}</p>
        <p className="mt-3 max-w-prose whitespace-pre-line text-cacao-suave">{largo}</p>
        <Variantes producto={p} nombres={nombres} alEnfocar={setEnfocada} />
      </div>
    </div>
  );
}
