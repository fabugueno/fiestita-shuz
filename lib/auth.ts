import "server-only";
import { hash, verify } from "@node-rs/argon2";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { admin, haveIBeenPwned } from "better-auth/plugins";
import { db } from "./db";
import { rutaPanel, urlAbsoluta } from "./rutas";
import { DURACION_MAXIMA, MAX_CONTRASENA, MIN_CONTRASENA } from "./seguridad";

if (!process.env.BETTER_AUTH_SECRET || process.env.BETTER_AUTH_SECRET.length < 32) {
  throw new Error("BETTER_AUTH_SECRET falta o es muy corto (mínimo 32 caracteres). Ver .env.example.");
}

// Argon2id con los parámetros mínimos que recomienda OWASP (19 MiB, 2 pasadas).
const argon = { memoryCost: 19456, timeCost: 2, parallelism: 1 };

// Último enlace de restablecimiento generado por correo, para mostrárselo una vez al administrador que lo pidió
// (no hay correo todavía). Se borra al leerlo.
const enlacesGenerados = new Map<string, string>();
export function tomarEnlace(email: string) {
  const url = enlacesGenerados.get(email);
  enlacesGenerados.delete(email);
  return url;
}

export const auth = betterAuth({
  database: prismaAdapter(db, { provider: "postgresql" }),
  telemetry: { enabled: false },
  emailAndPassword: {
    enabled: true,
    // Sin registro público: los usuarios los crea un administrador.
    disableSignUp: true,
    minPasswordLength: MIN_CONTRASENA,
    maxPasswordLength: MAX_CONTRASENA,
    password: {
      hash: (clave) => hash(clave, argon),
      verify: ({ hash: h, password }) => verify(h, password),
    },
    resetPasswordTokenExpiresIn: 15 * 60,
    revokeSessionsOnPasswordReset: true,
    // shortcut: sin dominio no hay correo. El enlace queda en la consola del servidor y se le muestra al
    // administrador que lo generó. Al comprar dominio: enviarlo con Resend aquí.
    sendResetPassword: async ({ user, token }) => {
      // Enlace propio a la ruta secreta: la API de Better Auth (/api/auth) no se publica.
      const url = urlAbsoluta(rutaPanel(`/restablecer?token=${encodeURIComponent(token)}`));
      enlacesGenerados.set(user.email, url);
      if (process.env.NODE_ENV !== "production") console.info(`[panel] Enlace de contraseña para ${user.email}: ${url}`);
    },
  },
  // Los tokens de enlaces se guardan como hash SHA-256: leer la base de datos no da enlaces válidos.
  // scripts/crear-admin.mts replica este formato.
  verification: { storeIdentifier: "hashed" },
  session: {
    // Máximo absoluto. La inactividad de 30 min se controla en lib/sesion.ts.
    expiresIn: DURACION_MAXIMA / 1000,
    disableSessionRefresh: true,
  },
  advanced: {
    cookiePrefix: "fs",
    useSecureCookies: process.env.NODE_ENV === "production",
    defaultCookieAttributes: { httpOnly: true, sameSite: "strict" },
    // Detrás de Vercel o Cloudflare la IP real viene en estas cabeceras.
    ipAddress: { ipAddressHeaders: ["cf-connecting-ip", "x-real-ip", "x-forwarded-for"] },
  },
  plugins: [
    admin({ defaultRole: "admin", adminRoles: ["admin"] }),
    haveIBeenPwned({
      customPasswordCompromisedMessage:
        "Esta contraseña aparece en filtraciones públicas de datos. Elige otra que no uses en ningún otro sitio.",
    }),
    // Debe ir al final: guarda las cookies cuando el login se hace desde una Server Action.
    nextCookies(),
  ],
});
