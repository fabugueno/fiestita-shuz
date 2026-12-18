import { cacheLife } from "next/cache";
import Image from "next/image";
import { ArmaTuFiesta } from "@/components/ArmaTuFiesta";
import { BotonFlotante } from "@/components/BotonFlotante";
import { BotonWsp } from "@/components/BotonWsp";
import { Carrusel } from "@/components/Carrusel";
import { Footer } from "@/components/Footer";
import { HeroVideo } from "@/components/HeroVideo";
import { Navbar } from "@/components/Navbar";
import { fotoHero } from "@/content/fotos";
import { comunas, faq, promos, sitio } from "@/content/site";
import { catalogoPublico, productosDe } from "@/lib/catalogo";

// Se recalcula cada hora para que las promociones aparezcan y expiren solas.
async function promoVigente() {
  "use cache";
  cacheLife("hours");
  const ahora = Date.now();
  return promos.find((p) => Date.parse(p.inicio) <= ahora && ahora < Date.parse(p.fin));
}

const contenedor = "mx-auto max-w-6xl px-4 sm:px-6";
const h2 = "titulo text-4xl sm:text-5xl lg:text-6xl";

export default async function Home() {
  const [promo, catalogo] = await Promise.all([promoVigente(), catalogoPublico()]);
  const productos = productosDe(catalogo);

  return (
    <>
      {promo && <p className="bg-rosa px-4 py-2 text-center font-bold text-frambuesa-oscuro">{promo.texto}</p>}

      <Navbar />

      <main>
        <HeroVideo />

        <section id="nosotros" aria-labelledby="nosotros-t" className="scroll-mt-24 py-20 sm:py-28">
          <div className={`${contenedor} grid items-center gap-10 md:grid-cols-[5fr_6fr] lg:gap-20`}>
            <div className="relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-2xl bg-rosa md:max-w-none">
              <Image
                src={fotoHero.src}
                alt={fotoHero.alt}
                fill
                placeholder="blur"
                sizes="(min-width: 768px) 45vw, 90vw"
                className="object-cover"
              />
            </div>
            <div>
              <h2 id="nosotros-t" className={`${h2} text-frambuesa`}>
                La diversión del sabor, en tu fiesta
              </h2>
              <p className="mt-6 max-w-prose text-lg">
                Somos {sitio.nombre}. Llevamos carritos de comida y máquinas de dulces a cumpleaños, matrimonios y
                eventos del Valle de Aconcagua.
              </p>
              <p className="mt-4 max-w-prose text-cacao-suave">
                Todo se prepara en el momento, frente a tus invitados: el completo recién armado, el helado que sale de
                la máquina, el algodón que los niños ven crecer. Llegamos antes de la hora, montamos, atendemos y
                desmontamos al terminar. Tú solo disfrutas la fiesta.
              </p>
              <ul className="mt-10 grid gap-6 border-t-2 border-frambuesa/25 pt-8 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-linea">
                <li className="sm:pr-5">
                  <span className="titulo block text-3xl whitespace-nowrap text-frambuesa">3 horas</span>
                  <span className="text-base text-cacao-suave">de servicio base</span>
                </li>
                <li className="sm:px-5">
                  <span className="titulo block text-3xl whitespace-nowrap text-frambuesa">Montaje</span>
                  <span className="text-base text-cacao-suave">y desmontaje incluidos</span>
                </li>
                <li className="sm:pl-5">
                  <span className="titulo block text-3xl whitespace-nowrap text-frambuesa">{comunas.length} comunas</span>
                  <span className="text-base text-cacao-suave">del valle</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        <Carrusel productos={productos} />

        <section id="arma" aria-labelledby="arma-t" className="oscuro scroll-mt-24 bg-frambuesa-oscuro py-20 text-crema sm:py-28">
          <div className={contenedor}>
            <h2 id="arma-t" className={h2}>
              Arma tu fiesta
            </h2>
            <p className="mt-3 mb-12 max-w-xl text-crema/80">
              Marca lo que te interesa y te dejamos el mensaje listo para enviar.
            </p>
            <ArmaTuFiesta productos={productos} />
          </div>
        </section>

        <section id="cobertura" aria-labelledby="cobertura-t" className="scroll-mt-24 py-20 sm:py-28">
          <div className={`${contenedor} grid gap-8 lg:grid-cols-[1fr_1.5fr] lg:gap-16`}>
            <div>
              <h2 id="cobertura-t" className={`${h2} text-frambuesa`}>
                Dónde llegamos
              </h2>
              <p className="mt-3 max-w-md text-cacao-suave">
                Atendemos en el Valle de Aconcagua. ¿Tu comuna queda cerca y no aparece? Pregúntanos igual.
              </p>
            </div>
            <ul className="flex flex-wrap content-center gap-x-3 gap-y-3">
              {comunas.map((c) => (
                <li key={c} className="titulo rounded-full bg-rosa px-5 py-2.5 text-xl text-frambuesa-oscuro sm:text-2xl">
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="preguntas" aria-labelledby="preguntas-t" className="scroll-mt-24 bg-rosa py-20 sm:py-28">
          <div className={`${contenedor} grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-16`}>
            <div>
              <h2 id="preguntas-t" className={`${h2} text-frambuesa`}>
                Preguntas frecuentes
              </h2>
              <BotonWsp className="mt-8">Preguntar por WhatsApp</BotonWsp>
            </div>
            <div className="divide-y divide-frambuesa/20 rounded-3xl bg-crema px-5 sm:px-8">
              {faq.map((f) => (
                <details key={f.pregunta} className="group">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-bold [&::-webkit-details-marker]:hidden">
                    {f.pregunta}
                    <span
                      aria-hidden="true"
                      className="grid size-8 shrink-0 place-items-center rounded-full bg-rosa text-xl leading-none text-frambuesa-oscuro transition-transform group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="pb-5 text-cacao-suave">{f.respuesta}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />

      <BotonFlotante>
        <BotonWsp className="shadow-lg shadow-cacao/25">Cotizar</BotonWsp>
      </BotonFlotante>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "LocalBusiness",
            name: sitio.nombre,
            description: sitio.descripcion,
            areaServed: comunas.map((c) => ({ "@type": "City", name: c })),
          }),
        }}
      />
    </>
  );
}
