"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";

// Foto actual a la izquierda del formulario, con el botón para cambiarla y una vista previa de la elegida.
export function SelectorImagen({ actual, nombre, propia }: { actual: string | StaticImageData | null; nombre: string; propia: boolean }) {
  const entrada = useRef<HTMLInputElement>(null);
  const [archivo, setArchivo] = useState<{ nombre: string; url: string } | null>(null);
  useEffect(() => () => { if (archivo) URL.revokeObjectURL(archivo.url); }, [archivo]);
  const src = archivo?.url ?? actual;

  return (
    <div className="grid max-w-64 content-start gap-3">
      <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-rosa">
        {src ? (
          <Image src={src} alt={`Imagen de ${nombre}`} fill sizes="16rem" unoptimized={!!archivo} className="object-cover" />
        ) : (
          <p className="grid h-full place-items-center p-4 text-center text-[0.9375rem] text-cacao-suave">Sin imagen todavía</p>
        )}
      </div>
      <input
        ref={entrada}
        name="foto"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        tabIndex={-1}
        className="sr-only"
        onChange={(e) => {
          const f = e.target.files?.[0];
          setArchivo(f ? { nombre: f.name, url: URL.createObjectURL(f) } : null);
        }}
      />
      <button type="button" onClick={() => entrada.current?.click()} className="btn justify-center">
        Cambiar imagen
      </button>
      <p className="min-h-11 break-words rounded-xl border border-cacao/55 bg-white px-3.5 py-2.5 text-[0.9375rem] text-cacao-suave">
        {archivo ? archivo.nombre : "Ningún archivo elegido"}
      </p>
      <p className="text-sm text-cacao-suave">
        {archivo ? "Se guarda al pulsar Guardar cambios. " : ""}JPG, PNG o WebP de hasta 4 MB.
        {propia ? "" : actual ? " Hoy se usa una foto referencial de banco." : ""}
      </p>
      {propia && (
        <label className="flex min-h-11 items-center gap-3 font-semibold">
          <input type="checkbox" name="quitarFoto" className="size-5 accent-frambuesa" />
          Quitar la foto propia
        </label>
      )}
    </div>
  );
}
