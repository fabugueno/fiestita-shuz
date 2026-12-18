"use client";

import { useSyncExternalStore } from "react";
import { agregar, leer, quitar, type Item } from "./cotizacion";

// Se guarda solo en este navegador (localStorage) para que sobreviva al pasar de una página a otra. Nada se envía al sitio.
const CLAVE = "fiestitas-cotizacion";
const EVENTO = "fiestitas-cotizacion";
const vacio: Item[] = [];

let ultimoRaw: string | null | undefined;
let valor: Item[] = vacio;

function snapshot(): Item[] {
  try {
    const raw = localStorage.getItem(CLAVE);
    if (raw !== ultimoRaw) {
      ultimoRaw = raw;
      valor = leer(raw);
    }
  } catch {
    // almacenamiento bloqueado (modo privado estricto): se usa lo que hay en memoria
  }
  return valor;
}

function guardar(lista: Item[]) {
  valor = lista;
  try {
    ultimoRaw = JSON.stringify(lista);
    localStorage.setItem(CLAVE, ultimoRaw);
  } catch {}
  window.dispatchEvent(new Event(EVENTO));
}

function suscribir(cb: () => void) {
  window.addEventListener("storage", cb); // cambios hechos en otra pestaña
  window.addEventListener(EVENTO, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENTO, cb);
  };
}

export function useCotizacion() {
  const items = useSyncExternalStore(suscribir, snapshot, () => vacio);
  return {
    items,
    agregar: (item: Item) => guardar(agregar(snapshot(), item)),
    quitar: (id: string) => guardar(quitar(snapshot(), id)),
  };
}
