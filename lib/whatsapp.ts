export type Pedido = {
  servicios: string[];
  evento: string;
  fecha: string; // AAAA-MM-DD, como lo entrega <input type="date">
  comuna: string;
  invitados: string;
};

export function mensajeFiesta(p: Partial<Pedido>, base: string): string {
  const [a, m, d] = (p.fecha ?? "").split("-");
  const lineas = [
    p.servicios?.length && `Servicios: ${p.servicios.join(", ")}`,
    p.evento && `Tipo de evento: ${p.evento}`,
    p.fecha && `Fecha: ${d}-${m}-${a}`,
    p.comuna && `Comuna: ${p.comuna}`,
    p.invitados && `Invitados: ${p.invitados}`,
  ].filter(Boolean);
  return lineas.length ? `${base}\n${lineas.join("\n")}` : base;
}

export type Errores = Partial<Record<keyof Pedido, string>>;

// Todo es obligatorio para enviar. `hoy` en AAAA-MM-DD (hora local) para rechazar fechas pasadas.
export function validarPedido(p: Pedido, hoy: string): Errores {
  const e: Errores = {};
  const n = Number(p.invitados);
  if (!p.servicios.length) e.servicios = "Elige al menos un servicio.";
  if (!p.evento) e.evento = "Elige el tipo de evento.";
  if (!p.comuna) e.comuna = "Elige la comuna.";
  if (!p.fecha) e.fecha = "Elige la fecha del evento.";
  else if (p.fecha < hoy) e.fecha = "La fecha ya pasó. Elige una fecha desde hoy.";
  if (!p.invitados) e.invitados = "Indica cuántos invitados esperas.";
  else if (!Number.isInteger(n) || n < 1) e.invitados = "Escribe un número entero mayor que 0.";
  return e;
}

// Sin número, wa.me abre WhatsApp y deja elegir el contacto.
export function enlaceWhatsApp(numero: string, mensaje: string): string {
  return `https://wa.me/${numero.replace(/\D/g, "")}?text=${encodeURIComponent(mensaje)}`;
}
