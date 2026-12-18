import Link from "next/link";
import { rutaPanel } from "@/lib/rutas";
import { MIN_CONTRASENA } from "@/lib/seguridad";
import { restablecer } from "../acciones";
import { Tarjeta } from "../tarjeta";
import { Campo, Formulario } from "../ui";

export default async function Restablecer({ searchParams }: PageProps<"/admin/restablecer">) {
  const { token } = await searchParams;

  if (typeof token !== "string" || !token) {
    return (
      <Tarjeta titulo="Enlace no válido">
        <p className="text-cacao-suave">Este enlace está incompleto. Pide uno nuevo a otro administrador.</p>
        <Link href={rutaPanel("/ingresar")} className="btn mt-6">
          Ir a ingresar
        </Link>
      </Tarjeta>
    );
  }

  return (
    <Tarjeta titulo="Crea tu contraseña">
      <p className="mb-5 text-cacao-suave">
        Usa una frase larga que no uses en otro sitio, por ejemplo cuatro palabras sueltas. Se revisa que no aparezca
        en filtraciones públicas.
      </p>
      <Formulario accion={restablecer} boton="Guardar contraseña" mensajeArriba>
        <input type="hidden" name="token" value={token} />
        <Campo
          etiqueta="Contraseña nueva"
          name="nueva"
          type="password"
          autoComplete="new-password"
          required
          minLength={MIN_CONTRASENA}
          maxLength={128}
          ayuda={`Mínimo ${MIN_CONTRASENA} caracteres.`}
        />
        <Campo etiqueta="Repite la contraseña" name="repetir" type="password" autoComplete="new-password" required />
      </Formulario>
    </Tarjeta>
  );
}
