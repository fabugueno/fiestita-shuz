import Link from "next/link";
import { rutaPanel } from "@/lib/rutas";
import { recuperar } from "../acciones";
import { Tarjeta } from "../tarjeta";
import { Campo, Formulario } from "../ui";

export default function Recuperar() {
  return (
    <Tarjeta titulo="Recuperar contraseña">
      <p className="mb-5 text-cacao-suave">
        Escribe tu correo y se generará un enlace para crear una contraseña nueva. Mientras el panel no tenga correo
        configurado, otro administrador puede generarte el enlace desde Usuarios.
      </p>
      <Formulario accion={recuperar} boton="Generar enlace">
        <Campo etiqueta="Correo" name="email" type="email" autoComplete="username" required />
      </Formulario>
      <Link
        href={rutaPanel("/ingresar")}
        className="mt-5 inline-flex min-h-11 items-center font-bold text-frambuesa-oscuro underline underline-offset-4"
      >
        Volver a ingresar
      </Link>
    </Tarjeta>
  );
}
