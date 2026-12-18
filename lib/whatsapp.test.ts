import assert from "node:assert/strict";
import { test } from "node:test";
import { enlaceWhatsApp, mensajeFiesta, validarPedido } from "./whatsapp.ts";

test("validarPedido exige todo y rechaza fechas pasadas e invitados inválidos", () => {
  const vacio = { servicios: [], evento: "", fecha: "", comuna: "", invitados: "" };
  assert.deepEqual(Object.keys(validarPedido(vacio, "2026-11-24")).sort(), [
    "comuna",
    "evento",
    "fecha",
    "invitados",
    "servicios",
  ]);
  const ok = { servicios: ["Palomitas"], evento: "Cumpleaños", fecha: "2026-11-24", comuna: "Los Andes", invitados: "30" };
  assert.deepEqual(validarPedido(ok, "2026-11-24"), {});
  const malo = validarPedido({ ...ok, fecha: "2026-11-23", invitados: "0" }, "2026-11-24");
  assert.deepEqual(Object.keys(malo).sort(), ["fecha", "invitados"]);
  assert.ok(validarPedido({ ...ok, invitados: "2.5" }, "2026-11-24").invitados);
});

test("sin datos devuelve solo el mensaje base", () => {
  assert.equal(mensajeFiesta({ servicios: [] }, "Hola"), "Hola");
});

test("arma el mensaje con fecha DD-MM-AAAA y omite campos vacíos", () => {
  assert.equal(
    mensajeFiesta(
      { servicios: ["Palomitas", "Granizados"], evento: "", fecha: "2026-12-05", comuna: "Los Andes", invitados: "30" },
      "Hola",
    ),
    "Hola\nServicios: Palomitas, Granizados\nFecha: 05-12-2026\nComuna: Los Andes\nInvitados: 30",
  );
});

test("el enlace limpia el número y codifica el mensaje", () => {
  assert.equal(enlaceWhatsApp("+56 9 1234 5678", "Hola\n¿qué tal?"), "https://wa.me/56912345678?text=Hola%0A%C2%BFqu%C3%A9%20tal%3F");
});
