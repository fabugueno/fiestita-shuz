"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { entrada } from "../../estilos";

const MAX_DIGITOS = 9; // 999.999.999

const formatear = (digitos: string) => (digitos ? Number(digitos).toLocaleString("es-CL") : "");

// Campo de pesos: se escribe y se ve como 120.000, pero al formulario viaja solo el número (120000).
// Con value/onChange se controla desde fuera (siempre con dígitos); sin ellos guarda su propio valor.
export function InputPesos({
  name,
  defaultValue = "",
  value,
  onChange,
  className = entrada,
  ...props
}: {
  name?: string;
  defaultValue?: string | number;
  value?: string;
  onChange?: (digitos: string) => void;
  className?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "name" | "value" | "defaultValue" | "onChange" | "type" | "inputMode">) {
  const [propio, setPropio] = useState(String(defaultValue));
  const digitos = value ?? propio;
  const campo = useRef<HTMLInputElement>(null);
  // Cuántos dígitos quedan a la izquierda del cursor: al reformatear con puntos se vuelve a poner justo después del mismo dígito.
  const cursor = useRef<number | null>(null);
  useLayoutEffect(() => {
    const el = campo.current;
    if (!el || cursor.current === null || document.activeElement !== el) return;
    let n = cursor.current;
    let pos = 0;
    while (pos < el.value.length && n > 0) if (/\d/.test(el.value[pos++])) n--;
    el.setSelectionRange(pos, pos);
    cursor.current = null;
  });
  return (
    <>
      <input
        {...props}
        ref={campo}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={formatear(digitos)}
        onChange={(e) => {
          const crudo = e.target.value;
          const d = crudo.replace(/\D/g, "").slice(0, MAX_DIGITOS);
          cursor.current = Math.min(crudo.slice(0, e.target.selectionStart ?? crudo.length).replace(/\D/g, "").length, d.length);
          setPropio(d);
          onChange?.(d);
        }}
        className={className}
      />
      {name && <input type="hidden" name={name} value={digitos} />}
    </>
  );
}
