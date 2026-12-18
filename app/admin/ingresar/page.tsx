import Link from "next/link";
import { redirect } from "next/navigation";
import { rutaPanel } from "@/lib/rutas";
import { usuarioActual } from "@/lib/sesion";
import { ingresar } from "../acciones";
import { Tarjeta } from "../tarjeta";
import { Campo, Formulario } from "../ui";

export default async function Ingresar({ searchParams }: PageProps<"/admin/ingresar">) {
  if (await usuarioActual()) redirect(rutaPanel("/"));
  const { listo } = await searchParams;

  return (
    <Tarjeta titulo="Ingresar al panel">
      {listo && (
        <p className="mb-5 rounded-xl bg-rosa px-4 py-3 font-semibold text-frambuesa-oscuro">
          Contraseña guardada. Ya puedes ingresar.
        </p>
      )}
      <Formulario accion={ingresar} boton="Ingresar" mensajeArriba>
        <Campo etiqueta="Correo" name="email" type="email" autoComplete="username" required autoFocus />
        <Campo etiqueta="Contraseña" name="clave" type="password" autoComplete="current-password" required maxLength={128} />
      </Formulario>
      <Link
        href={rutaPanel("/recuperar")}
        className="mt-5 inline-flex min-h-11 items-center font-bold text-frambuesa-oscuro underline underline-offset-4"
      >
        Olvidé mi contraseña
      </Link>
    </Tarjeta>
  );
}
