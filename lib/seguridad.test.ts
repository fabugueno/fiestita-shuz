import assert from "node:assert/strict";
import { test } from "node:test";
import { esperaRestante, estadoSesion, problemaContrasena, slugValido } from "./seguridad.ts";

const MIN = 60_000;
const ahora = new Date("2026-11-24T12:00:00Z");
const hace = (min: number) => new Date(ahora.getTime() - min * MIN);
const fallo = (min: number) => ({ exitoso: false, createdAt: hace(min) });

test("cuenta: 4 fallos no bloquean, 5 bloquean 15 min desde el último", () => {
  assert.equal(esperaRestante([1, 2, 3, 4].map(fallo), [], ahora), 0);
  assert.equal(esperaRestante([1, 2, 3, 4, 5].map(fallo), [], ahora), 14 * MIN);
  assert.equal(esperaRestante([16, 17, 18, 19, 20].map(fallo), [], ahora), 0);
});

test("cuenta: un ingreso correcto reinicia el conteo; 10 fallos bloquean 1 h", () => {
  const conExito = [fallo(1), fallo(2), { exitoso: true, createdAt: hace(3) }, ...[4, 5, 6, 7].map(fallo)];
  assert.equal(esperaRestante(conExito, [], ahora), 0);
  assert.equal(esperaRestante(Array.from({ length: 10 }, (_, i) => fallo(i)), [], ahora), 60 * MIN);
});

test("IP: 20 fallos en 15 min bloquean hasta que el más viejo del tope salga de la ventana", () => {
  const ip = Array.from({ length: 20 }, (_, i) => hace(i * 0.5)); // 0 a 9,5 min atrás
  assert.equal(esperaRestante([], ip, ahora), 5.5 * MIN);
  assert.equal(esperaRestante([], ip.slice(0, 19), ahora), 0);
});

test("sesión: 30 min sin uso o 12 h la cierran; tras 5 min se renueva", () => {
  assert.equal(estadoSesion(hace(60), hace(2), ahora), "vigente");
  assert.equal(estadoSesion(hace(60), hace(6), ahora), "renovar");
  assert.equal(estadoSesion(hace(60), hace(30), ahora), "vencida");
  assert.equal(estadoSesion(hace(12 * 60), hace(1), ahora), "vencida");
});

test("contraseña: largo, repetición y datos personales", () => {
  assert.ok(problemaContrasena("corta"));
  assert.ok(problemaContrasena("aaaaaaaaaaaaaaab"));
  assert.ok(problemaContrasena("fabian-fiestas-2026", { email: "fabian@x.cl" }));
  assert.equal(problemaContrasena("carrito de helado soft azul", { email: "ana@x.cl", nombre: "Ana Pérez" }), null);
});

test("slug del panel: solo minúsculas, números y guiones, 12 a 64", () => {
  assert.ok(slugValido("acceso-a97a34bed26373ed"));
  assert.ok(!slugValido("admin"));
  assert.ok(!slugValido("Acceso/../x-123456789"));
  assert.ok(!slugValido(undefined));
});
