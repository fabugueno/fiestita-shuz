import Image from "next/image";
import Link from "next/link";
import logo from "@/content/fotos/logo-256.png";
import { rutaPanel } from "@/lib/rutas";
import { exigirUsuario } from "@/lib/sesion";
import { salir } from "../acciones";

async function Encabezado() {
  const u = await exigirUsuario();
  const enlaces = [
    ["/", "Inicio"],
    ["/usuarios", "Usuarios"],
    ["/cuenta", "Mi cuenta"],
  ];
  return (
    <header className="oscuro bg-frambuesa text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-6">
        <Link href={rutaPanel("/")} className="flex items-center gap-2.5">
          <Image src={logo} alt="" className="size-10" />
          <span className="titulo text-xl">Panel</span>
        </Link>
        <nav aria-label="Panel" className="flex flex-1 flex-wrap gap-x-5">
          {enlaces.map(([p, t]) => (
            <Link key={p} href={rutaPanel(p)} className="inline-flex min-h-11 items-center font-bold hover:underline">
              {t}
            </Link>
          ))}
        </nav>
        <span className="hidden text-sm text-white/90 sm:inline">{u.nombre}</span>
        <form action={salir}>
          <button type="submit" className="inline-flex min-h-11 items-center rounded-full border border-white/60 px-4 font-bold">
            Salir
          </button>
        </form>
      </div>
    </header>
  );
}

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <Encabezado />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">{children}</main>
    </>
  );
}
