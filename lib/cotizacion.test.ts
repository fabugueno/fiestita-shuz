import assert from "node:assert/strict";
import { test } from "node:test";
import { agregar, etiqueta, leer, quitar } from "./cotizacion.ts";

test("agregar suma productos nuevos y reemplaza las variantes de uno repetido sin moverlo", () => {
  let l = agregar([], { id: "completo", variantes: ["Clásico"] });
  l = agregar(l, { id: "helado", variantes: [] });
  l = agregar(l, { id: "completo", variantes: ["Italiano"] });
  assert.deepEqual(l, [
    { id: "completo", variantes: ["Italiano"] },
    { id: "helado", variantes: [] },
  ]);
  assert.deepEqual(quitar(l, "completo"), [{ id: "helado", variantes: [] }]);
});

test("etiqueta muestra las variantes entre paréntesis solo si hay", () => {
  assert.equal(etiqueta("Completos", ["Clásico", "Italiano"]), "Completos (Clásico, Italiano)");
  assert.equal(etiqueta("Palomitas", []), "Palomitas");
});

test("leer descarta datos guardados inválidos", () => {
  assert.deepEqual(leer(null), []);
  assert.deepEqual(leer("no es json"), []);
  assert.deepEqual(leer('{"id":"x"}'), []);
  assert.deepEqual(leer('[{"id":"a","variantes":["X"]},{"id":3},{"id":"b","variantes":[1]}]'), [
    { id: "a", variantes: ["X"] },
  ]);
});
