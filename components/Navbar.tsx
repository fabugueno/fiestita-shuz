import Image from "next/image";
import Link from "next/link";
import logo from "@/content/fotos/logo-256.png";
import { sitio } from "@/content/site";
import { BotonWsp } from "@/components/BotonWsp";
import { MenuMovil } from "@/components/MenuMovil";

const enlaces = [
  // Con "/" delante funcionan también desde las páginas de producto.
  { href: "/#nosotros", texto: "Nosotros" },
  { href: "/#carta", texto: "Carta" },
  { href: "/#arma", texto: "Arma tu fiesta" },
  { href: "/#cobertura", texto: "Cobertura" },
  { href: "/#preguntas", texto: "Preguntas" },
];

export function Navbar() {
  return (
    <header className="oscuro sticky top-0 z-40 bg-frambuesa text-white shadow-md shadow-frambuesa-oscuro/25">
      <div className="py-2.5">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <Image src={logo} alt={sitio.nombre} className="size-11 sm:size-13" />
            <span className="titulo text-2xl whitespace-nowrap">{sitio.nombre}</span>
          </Link>

          <nav aria-label="Principal" className="hidden items-center gap-6 whitespace-nowrap lg:flex">
            {enlaces.map((e) => (
              <a
                key={e.href}
                href={e.href}
                className="font-bold text-white hover:underline hover:underline-offset-6"
              >
                {e.texto}
              </a>
            ))}
          </nav>

          <div className="hidden lg:block">
            <BotonWsp className="btn-claro">Cotizar</BotonWsp>
          </div>

          <MenuMovil>
            <summary className="flex min-h-11 cursor-pointer list-none items-center rounded-full border border-white/60 px-5 font-bold [&::-webkit-details-marker]:hidden">
              Menú
            </summary>
            <div className="absolute right-0 top-full mt-2 flex w-64 flex-col gap-1 rounded-[1.25rem] bg-crema p-3 text-cacao shadow-xl">
              {enlaces.map((e) => (
                <a
                  key={e.href}
                  href={e.href}
                  className="flex min-h-11 items-center rounded-xl px-3 font-semibold hover:bg-rosa"
                >
                  {e.texto}
                </a>
              ))}
              <div className="mt-2">
                <BotonWsp className="w-full justify-center">Cotizar</BotonWsp>
              </div>
            </div>
          </MenuMovil>
        </div>
      </div>
    </header>
  );
}
