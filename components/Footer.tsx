import Image from "next/image";
import Link from "next/link";
import { IconoWhatsApp } from "@/components/BotonWsp";
import logo from "@/content/fotos/logo-256.png";
import { fotoHero, fotosProducto } from "@/content/fotos";
import { redes, sitio } from "@/content/site";
import { enlaceWhatsApp } from "@/lib/whatsapp";

// Año fijo: new Date() en un server component con Cache Components rompe el prerender.
const ANIO = 2026;

const enlaces = [
  { href: "/#nosotros", texto: "Nosotros" },
  { href: "/#carta", texto: "Carta" },
  { href: "/#arma", texto: "Arma tu fiesta" },
  { href: "/#cobertura", texto: "Cobertura" },
  { href: "/#preguntas", texto: "Preguntas" },
];

const iconos = {
  instagram:
    "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zm5.2-3.7a1 1 0 1 1 0 2 1 1 0 0 1 0-2z",
  facebook:
    "M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.9.3-1.6 1.7-1.6h1.7V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.3h2.9V22h3.3z",
};

const sociales = [
  { id: "instagram", href: redes.instagram },
  { id: "facebook", href: redes.facebook },
  { id: "whatsapp", href: enlaceWhatsApp(sitio.whatsapp, sitio.mensaje) },
] as const;

const creditos = [fotoHero, ...Object.values(fotosProducto)];
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

export function Footer() {
  return (
    <footer className="oscuro bg-frambuesa-oscuro pb-28 pt-16 text-crema">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <div className="flex items-center gap-4">
              <Image src={logo} alt="" className="size-22" />
              <span className="titulo text-3xl">{sitio.nombre}</span>
            </div>
            <p className="mt-4 max-w-sm text-crema/85">
              Carritos de comida y máquinas de dulces para fiestas en el Valle de Aconcagua.
            </p>
          </div>

          <div>
            <ul className="grid grid-cols-2 gap-x-6">
              {enlaces.map((e) => (
                <li key={e.href}>
                  <a href={e.href} className="flex min-h-11 items-center text-crema/85 hover:underline hover:underline-offset-6">
                    {e.texto}
                  </a>
                </li>
              ))}
            </ul>
            <p className="titulo mt-6 text-lg">Escríbenos y síguenos</p>
            <div className="mt-3 flex gap-3">
              {sociales
                .filter((s) => s.href)
                .map((s) => (
                  <a
                    key={s.id}
                    href={s.href}
                    {...ext}
                    aria-label={`${s.id === "instagram" ? "Instagram" : s.id === "facebook" ? "Facebook" : "WhatsApp"} de ${sitio.nombre}`}
                    className="flex size-12 items-center justify-center rounded-full bg-crema/10 hover:bg-crema/20"
                  >
                    {s.id === "whatsapp" ? (
                      <IconoWhatsApp size={22} />
                    ) : (
                      <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" fillRule="evenodd" aria-hidden="true">
                        <path d={iconos[s.id]} />
                      </svg>
                    )}
                  </a>
                ))}
            </div>
          </div>
        </div>

        <hr className="my-10 border-crema/20" />

        <div className="flex flex-col gap-2 text-sm text-crema/85 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <p>© {ANIO} {sitio.nombre}</p>
          <p>Este sitio no usa cookies ni guarda datos personales.</p>
          <Link href="/privacidad" className="inline-flex min-h-11 items-center underline">
            Aviso de privacidad
          </Link>
        </div>

        <details className="mt-4 text-sm text-crema/85">
          <summary className="flex min-h-11 cursor-pointer items-center">Créditos de las fotos</summary>
          <ul className="mt-2 gap-x-8 sm:columns-2">
            {creditos.map((f) => (
              <li key={f.fuente} className="mb-2 break-inside-avoid">
                <a href={f.fuente} {...ext} className="underline">{f.alt}</a>
                , {f.autor}, <a href={f.licenciaUrl} {...ext} className="underline">{f.licencia}</a>
              </li>
            ))}
          </ul>
        </details>
      </div>
    </footer>
  );
}
