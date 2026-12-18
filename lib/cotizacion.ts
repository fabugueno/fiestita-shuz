// Servicios elegidos para la cotización: id del producto y las variantes marcadas.
export type Item = { id: string; variantes: string[] };

// Si el producto ya estaba, se reemplazan sus variantes y conserva su lugar.
export function agregar(lista: Item[], item: Item): Item[] {
  return lista.some((x) => x.id === item.id) ? lista.map((x) => (x.id === item.id ? item : x)) : [...lista, item];
}

export function quitar(lista: Item[], id: string): Item[] {
  return lista.filter((x) => x.id !== id);
}

export function etiqueta(nombre: string, variantes: string[]): string {
  return variantes.length ? `${nombre} (${variantes.join(", ")})` : nombre;
}

// Lo guardado viene del navegador: se valida en vez de confiar en su forma.
export function leer(raw: string | null): Item[] {
  try {
    const v: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(v)) return [];
    return v.filter(
      (x): x is Item =>
        typeof x?.id === "string" && Array.isArray(x.variantes) && x.variantes.every((s: unknown) => typeof s === "string"),
    );
  } catch {
    return [];
  }
}
