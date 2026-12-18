import assert from "node:assert/strict";
import { test } from "node:test";
import { leerPesos, pesos, slugificar, tipoImagen } from "./productos.ts";

test("slugificar quita tildes y símbolos", () => {
  assert.equal(slugificar("Algodón de azúcar"), "algodon-de-azucar");
  assert.equal(slugificar("  ¡Papas  fritas! "), "papas-fritas");
  assert.equal(slugificar("???"), "");
});

test("leerPesos acepta enteros con formato y rechaza lo demás", () => {
  assert.equal(leerPesos(""), null);
  assert.equal(leerPesos("12.500"), 12500);
  assert.equal(leerPesos("$ 3500"), 3500);
  assert.equal(leerPesos("0"), 0);
  assert.equal(leerPesos("12,5"), "invalido");
  assert.equal(leerPesos("-100"), "invalido");
  assert.equal(leerPesos("abc"), "invalido");
});

test("pesos formatea en CLP", () => {
  assert.match(pesos(12500), /12\.500/);
  assert.equal(pesos(null), "Sin precio");
});

test("tipoImagen reconoce jpeg, png y webp por los bytes y rechaza el resto", () => {
  assert.equal(tipoImagen(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0])), "image/jpeg");
  assert.equal(tipoImagen(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0])), "image/png");
  assert.equal(tipoImagen(Uint8Array.from([..."RIFF"].map((c) => c.charCodeAt(0)).concat([0, 0, 0, 0], [..."WEBP"].map((c) => c.charCodeAt(0)), [0]))), "image/webp");
  assert.equal(tipoImagen(new TextEncoder().encode("<svg xmlns='http://www.w3.org/2000/svg'></svg>")), null);
  assert.equal(tipoImagen(new Uint8Array()), null);
});
