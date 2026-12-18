// Reglas de seguridad del panel, sin dependencias para poder probarlas solas.

const MIN = 60_000;

// Bloqueo progresivo por cuenta: tras N fallos seguidos (desde el último ingreso correcto), espera creciente.
const ESCALONES_CUENTA = [
  { fallos: 5, espera: 15 * MIN },
  { fallos: 10, espera: 60 * MIN },
  { fallos: 20, espera: 24 * 60 * MIN },
];
// Por IP: muchos fallos en poco tiempo, contra cualquier cuenta.
export const VENTANA_IP = 15 * MIN;
const MAX_FALLOS_IP = 20;

export type Intento = { exitoso: boolean; createdAt: Date };

/**
 * Cuánto falta para poder intentar de nuevo (0 = puede intentar).
 * `cuenta`: intentos del correo, del más nuevo al más viejo. `fallosIp`: fallos de la IP dentro de VENTANA_IP.
 */
export function esperaRestante(cuenta: Intento[], fallosIp: Date[], ahora: Date): number {
  const t = ahora.getTime();
  let espera = 0;

  const seguidos: Date[] = [];
  for (const i of cuenta) {
    if (i.exitoso) break;
    seguidos.push(i.createdAt);
  }
  const escalon = [...ESCALONES_CUENTA].reverse().find((e) => seguidos.length >= e.fallos);
  if (escalon) espera = Math.max(espera, seguidos[0].getTime() + escalon.espera - t);

  const recientes = fallosIp.filter((f) => t - f.getTime() < VENTANA_IP).sort((a, b) => a.getTime() - b.getTime());
  if (recientes.length >= MAX_FALLOS_IP) {
    // se libera cuando el fallo que la puso en el tope sale de la ventana
    espera = Math.max(espera, recientes[recientes.length - MAX_FALLOS_IP].getTime() + VENTANA_IP - t);
  }
  return Math.max(0, espera);
}

// Sesión: se cierra tras 30 min sin uso o 12 h desde que se abrió, lo que pase primero.
export const INACTIVIDAD = 30 * MIN;
export const DURACION_MAXIMA = 12 * 60 * MIN;
// La última actividad se guarda como mucho cada 5 min, para no escribir en cada página.
export const RENOVAR_CADA = 5 * MIN;

export function estadoSesion(creada: Date, ultimaActividad: Date, ahora: Date): "vigente" | "renovar" | "vencida" {
  const t = ahora.getTime();
  if (t - creada.getTime() >= DURACION_MAXIMA) return "vencida";
  const quieta = t - ultimaActividad.getTime();
  if (quieta >= INACTIVIDAD) return "vencida";
  return quieta >= RENOVAR_CADA ? "renovar" : "vigente";
}

export const MIN_CONTRASENA = 12;
export const MAX_CONTRASENA = 128;

// Largo antes que reglas de símbolos (NIST 800-63B). Lo filtrado lo revisa Have I Been Pwned aparte.
export function problemaContrasena(clave: string, datos: { email?: string; nombre?: string } = {}): string | null {
  if (clave.length < MIN_CONTRASENA) return `Usa al menos ${MIN_CONTRASENA} caracteres.`;
  if (clave.length > MAX_CONTRASENA) return `Usa como máximo ${MAX_CONTRASENA} caracteres.`;
  if (new Set(clave).size < 5) return "Tiene demasiados caracteres repetidos.";
  const minus = clave.toLowerCase();
  const partes = [datos.email?.split("@")[0], ...(datos.nombre?.split(/\s+/) ?? [])].filter(
    (x): x is string => !!x && x.length >= 4,
  );
  if (partes.some((p) => minus.includes(p.toLowerCase()))) return "No uses tu nombre ni tu correo en la contraseña.";
  return null;
}

export function slugValido(slug: string | undefined): slug is string {
  return !!slug && /^[a-z0-9-]{12,64}$/.test(slug);
}
