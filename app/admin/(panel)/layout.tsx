import Image from "next/image";
import Link from "next/link";
import logo from "@/content/fotos/logo-256.png";
import { rutaPanel } from "@/lib/rutas";
import { exigirUsuario } from "@/lib/sesion";
import { salir } from "../acciones";
import { NavPanel } from "./NavPanel";

async function Encabezado() {
  const u = await exigirUsuario();
  const enlaces = [
    { href: rutaPanel("/"), texto: "Inicio", icono: "inicio" },
    { href: rutaPanel("/productos"), texto: "Productos", icono: "productos" },
    { href: rutaPanel("/usuarios"), texto: "Usuarios", icono: "usuarios" },
    { href: rutaPanel("/cuenta"), texto: "Mi cuenta", icono: "cuenta" },
  ] as const;
  return (
    <header className="oscuro relative z-30 bg-frambuesa text-white">
      <div className="mx-auto flex max-w-6xl items-center gap-x-3 px-4 py-2 sm:gap-x-6 sm:px-6 sm:py-3">
        <Link href={rutaPanel("/")} className="flex shrink-0 items-center gap-2.5">
          <Image src={logo} alt="" className="size-10" />
          <span className="titulo text-xl">Panel</span>
        </Link>
        <NavPanel enlaces={[...enlaces]} raiz={rutaPanel("/")} nombre={u.nombre} salir={salir} />
      </div>
    </header>
  );
}

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <Encabezado />
      <main className="mx-auto max-w-6xl px-4 pt-6 pb-8 sm:px-6 sm:py-12">{children}</main>
    </>
  );
}
