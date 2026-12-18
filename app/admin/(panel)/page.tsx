import Link from "next/link";
import { rutaPanel } from "@/lib/rutas";
import { exigirUsuario } from "@/lib/sesion";

const proximos = [
  ["Eventos", "Pendientes de cotización, cotización enviada, pagados y rechazados."],
  ["Cotizaciones", "Generar PDF e imagen con los precios del panel."],
  ["Calendario", "Resumen del mes y eventos por fecha."],
];

export default async function Inicio() {
  const u = await exigirUsuario();
  return (
    <>
      <h1 className="titulo text-4xl sm:text-5xl">Hola, {u.nombre.split(" ")[0]}</h1>
      <p className="mt-3 max-w-prose text-cacao-suave">
        Desde aquí se administra el sitio. Por ahora están listos el acceso, los usuarios y los productos.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <Link href={rutaPanel("/productos")} className="rounded-2xl bg-white p-6 shadow-sm hover:shadow-md">
          <h2 className="titulo text-2xl text-frambuesa">Productos</h2>
          <p className="mt-1 text-cacao-suave">Carta, variantes, precios y qué se muestra en el sitio.</p>
        </Link>
        <Link href={rutaPanel("/usuarios")} className="rounded-2xl bg-white p-6 shadow-sm hover:shadow-md">
          <h2 className="titulo text-2xl text-frambuesa">Usuarios</h2>
          <p className="mt-1 text-cacao-suave">Invitar administradores, desactivarlos y ver la actividad.</p>
        </Link>
        <Link href={rutaPanel("/cuenta")} className="rounded-2xl bg-white p-6 shadow-sm hover:shadow-md">
          <h2 className="titulo text-2xl text-frambuesa">Mi cuenta</h2>
          <p className="mt-1 text-cacao-suave">Cambiar tu contraseña y cerrar tus otras sesiones.</p>
        </Link>
      </div>

      <h2 className="titulo mt-12 text-2xl">Próximamente</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {proximos.map(([t, d]) => (
          <li key={t} className="rounded-2xl border border-dashed border-cacao/25 p-5">
            <p className="font-bold">{t}</p>
            <p className="text-[0.9375rem] text-cacao-suave">{d}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
