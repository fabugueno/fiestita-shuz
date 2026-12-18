import { db } from "@/lib/db";
import { exigirUsuario } from "@/lib/sesion";
import { cambiarAcceso, cerrarSesiones, crearUsuario, generarEnlace } from "../../acciones";
import { Campo, Formulario } from "../../ui";

const fecha = new Intl.DateTimeFormat("es-CL", { dateStyle: "short", timeStyle: "short", timeZone: "America/Santiago" });

const ACCIONES: Record<string, string> = {
  ingreso: "Ingresó",
  ingreso_fallido: "Intento fallido",
  ingreso_bloqueado: "Intento bloqueado",
  salida: "Salió",
  recuperar_solicitado: "Pidió recuperar contraseña",
  contrasena_restablecida: "Restableció una contraseña",
  contrasena_cambiada: "Cambió su contraseña",
  usuario_creado: "Creó un usuario",
  usuario_desactivado: "Desactivó un usuario",
  usuario_reactivado: "Reactivó un usuario",
  enlace_contrasena_generado: "Generó un enlace de contraseña",
  sesiones_cerradas: "Cerró sesiones",
  producto_creado: "Creó un producto",
  producto_editado: "Editó un producto",
  producto_activado: "Mostró un producto en el sitio",
  producto_desactivado: "Ocultó un producto del sitio",
  linea_creada: "Creó una línea",
  linea_editada: "Editó una línea",
  linea_borrada: "Borró una línea",
  hora_adicional_editada: "Cambió la hora adicional",
};

export default async function Usuarios() {
  const yo = await exigirUsuario();
  const [usuarios, actividad] = await Promise.all([
    db.user.findMany({
      orderBy: { createdAt: "asc" },
      include: {
        accounts: { where: { providerId: "credential" }, select: { id: true } },
        _count: { select: { sessions: { where: { expiresAt: { gt: new Date() } } } } },
      },
    }),
    db.auditoria.findMany({ orderBy: { createdAt: "desc" }, take: 40, include: { user: { select: { name: true } } } }),
  ]);

  return (
    <>
      <h1 className="titulo text-4xl">Usuarios</h1>
      <p className="mt-2 max-w-prose text-cacao-suave">
        Todos tienen acceso completo al panel. No hay registro público: solo se entra si otro administrador te invita.
      </p>

      <section aria-labelledby="lista-t" className="mt-10">
        <h2 id="lista-t" className="sr-only">
          Lista de usuarios
        </h2>
        <ul className="grid gap-4">
          {usuarios.map((x) => {
            const estado = x.banned
              ? "Desactivado"
              : x.accounts.length === 0
                ? "Invitado, sin contraseña todavía"
                : x._count.sessions > 0
                  ? `Activo, ${x._count.sessions} ${x._count.sessions === 1 ? "sesión abierta" : "sesiones abiertas"}`
                  : "Activo";
            return (
              <li key={x.id} className="rounded-2xl bg-white p-5 sm:p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <p className="text-lg font-bold">
                    {x.name}
                    {x.id === yo.id && <span className="font-medium text-cacao-suave"> (tú)</span>}
                  </p>
                  <p className={`text-[0.9375rem] font-semibold ${x.banned ? "text-frambuesa-oscuro" : "text-cacao-suave"}`}>
                    {estado}
                  </p>
                </div>
                <p className="text-cacao-suave">{x.email}</p>
                <div className="mt-4 flex flex-wrap items-start gap-3">
                  <Formulario accion={generarEnlace} boton="Generar enlace de contraseña" variante="suave" className="grid gap-2">
                    <input type="hidden" name="id" value={x.id} />
                  </Formulario>
                  {x.id !== yo.id && (
                    <>
                      <Formulario accion={cerrarSesiones} boton="Cerrar sus sesiones" variante="suave" className="grid gap-2">
                        <input type="hidden" name="id" value={x.id} />
                      </Formulario>
                      <Formulario
                        accion={cambiarAcceso}
                        boton={x.banned ? "Reactivar" : "Desactivar"}
                        variante="suave"
                        className="grid gap-2"
                      >
                        <input type="hidden" name="id" value={x.id} />
                      </Formulario>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="nuevo-t" className="mt-10 rounded-2xl bg-white p-6 sm:p-8">
        <h2 id="nuevo-t" className="titulo text-2xl">
          Invitar administrador
        </h2>
        <p className="mt-1 mb-6 max-w-prose text-[0.9375rem] text-cacao-suave">
          Se crea sin contraseña y se genera un enlace para que la persona defina la suya. Envíaselo por un canal privado.
        </p>
        <Formulario accion={crearUsuario} boton="Crear e invitar" className="grid max-w-xl gap-5">
          <Campo etiqueta="Nombre" name="nombre" autoComplete="off" required maxLength={80} />
          <Campo etiqueta="Correo" name="email" type="email" autoComplete="off" required />
        </Formulario>
      </section>

      <section aria-labelledby="actividad-t" className="mt-10">
        <h2 id="actividad-t" className="titulo text-2xl">
          Actividad reciente
        </h2>
        <p className="mt-1 text-[0.9375rem] text-cacao-suave">Últimos 40 registros de la bitácora de acceso.</p>
        <div className="mt-4 overflow-x-auto rounded-2xl bg-white">
          <table className="w-full text-left text-[0.9375rem] max-md:block md:min-w-[36rem]">
            <thead className="border-b border-linea text-cacao-suave max-md:sr-only">
              <tr>
                <th className="px-4 py-3 font-semibold">Fecha</th>
                <th className="px-4 py-3 font-semibold">Quién</th>
                <th className="px-4 py-3 font-semibold">Qué</th>
                <th className="px-4 py-3 font-semibold">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-linea max-md:block">
              {actividad.map((a) => (
                <tr key={a.id} className="max-md:grid max-md:grid-cols-2 max-md:gap-x-4 max-md:gap-y-2 max-md:px-4 max-md:py-3">
                  <td data-label="Fecha" className="px-4 py-2.5 max-md:p-0 max-md:before:block max-md:before:text-xs max-md:before:font-semibold max-md:before:text-cacao-suave max-md:before:content-[attr(data-label)] whitespace-nowrap">{fecha.format(a.createdAt)}</td>
                  <td data-label="Quién" className="px-4 py-2.5 max-md:p-0 max-md:before:block max-md:before:text-xs max-md:before:font-semibold max-md:before:text-cacao-suave max-md:before:content-[attr(data-label)]">{a.user?.name ?? a.detalle ?? "Sin sesión"}</td>
                  <td data-label="Qué" className="px-4 py-2.5 max-md:p-0 max-md:before:block max-md:before:text-xs max-md:before:font-semibold max-md:before:text-cacao-suave max-md:before:content-[attr(data-label)]">
                    {ACCIONES[a.accion] ?? a.accion}
                    {a.user && a.detalle && <span className="text-cacao-suave">: {a.detalle}</span>}
                  </td>
                  <td data-label="IP" className="px-4 py-2.5 max-md:p-0 max-md:before:block max-md:before:text-xs max-md:before:font-semibold max-md:before:text-cacao-suave max-md:before:content-[attr(data-label)] font-mono text-sm">{a.ip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
