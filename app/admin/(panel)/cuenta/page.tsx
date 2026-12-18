import { db } from "@/lib/db";
import { MIN_CONTRASENA } from "@/lib/seguridad";
import { exigirUsuario } from "@/lib/sesion";
import { cambiarContrasena } from "../../acciones";
import { Campo, Formulario } from "../../ui";

const fecha = new Intl.DateTimeFormat("es-CL", { dateStyle: "short", timeStyle: "short", timeZone: "America/Santiago" });

export default async function Cuenta() {
  const u = await exigirUsuario();
  const sesiones = await db.session.findMany({
    where: { userId: u.id, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      <h1 className="titulo text-4xl">Mi cuenta</h1>
      <p className="mt-2 text-cacao-suave">
        {u.nombre}, {u.email}
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <section aria-labelledby="clave-t" className="rounded-2xl bg-white p-6 sm:p-8">
          <h2 id="clave-t" className="titulo text-2xl">
            Cambiar contraseña
          </h2>
          <p className="mt-1 mb-6 text-[0.9375rem] text-cacao-suave">Al cambiarla se cierran tus otras sesiones.</p>
          <Formulario accion={cambiarContrasena} boton="Cambiar contraseña">
            <Campo etiqueta="Contraseña actual" name="actual" type="password" autoComplete="current-password" required />
            <Campo
              etiqueta="Contraseña nueva"
              name="nueva"
              type="password"
              autoComplete="new-password"
              required
              minLength={MIN_CONTRASENA}
              maxLength={128}
              ayuda={`Mínimo ${MIN_CONTRASENA} caracteres. Una frase larga es mejor que símbolos raros.`}
            />
            <Campo etiqueta="Repite la contraseña nueva" name="repetir" type="password" autoComplete="new-password" required />
          </Formulario>
        </section>

        <section aria-labelledby="sesiones-t" className="rounded-2xl bg-white p-6 sm:p-8">
          <h2 id="sesiones-t" className="titulo text-2xl">
            Sesiones abiertas
          </h2>
          <p className="mt-1 text-[0.9375rem] text-cacao-suave">
            Se cierran solas tras 30 minutos sin uso o 12 horas desde que ingresaste.
          </p>
          <ul className="mt-5 divide-y divide-linea">
            {sesiones.map((s) => (
              <li key={s.id} className="py-3 text-[0.9375rem]">
                <p className="font-semibold">
                  {s.id === u.sesionId ? "Esta sesión" : "Otra sesión"}, desde {fecha.format(s.createdAt)}
                </p>
                <p className="text-cacao-suave">IP {s.ipAddress ?? "desconocida"}</p>
                <p className="text-cacao-suave">{s.userAgent?.slice(0, 90) ?? "Navegador desconocido"}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
