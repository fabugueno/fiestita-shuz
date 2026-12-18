import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BotonWsp } from "@/components/BotonWsp";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { Variantes } from "@/components/Variantes";
import { fotosProducto } from "@/content/fotos";
import { lineas, sitio } from "@/content/site";

const activos = lineas.flatMap((l) => l.productos.filter((p) => p.activo).map((p) => ({ producto: p, linea: l })));
const buscar = (id: string) => activos.find((a) => a.producto.id === id);

// Una página estática por producto activo, generada en el build.
export function generateStaticParams() {
  return activos.map((a) => ({ id: a.producto.id }));
}

export async function generateMetadata({ params }: PageProps<"/productos/[id]">): Promise<Metadata> {
  const a = buscar((await params).id);
  if (!a) return {};
  return {
    title: `${a.producto.nombre} para tu fiesta | ${sitio.nombre}`,
    description: `${a.producto.descripcion} ${a.linea.nombre} para eventos en el Valle de Aconcagua.`,
  };
}

export default async function ProductoPage({ params }: PageProps<"/productos/[id]">) {
  const a = buscar((await params).id);
  if (!a) notFound();
  const { producto: p, linea } = a;
  const foto = fotosProducto[p.id];
  const otros = linea.productos.filter((x) => x.activo && x.id !== p.id);

  return (
    <>
      <Navbar />

      <main>
        <section aria-labelledby="producto-t" className="py-12 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Link
              href="/#productos"
              className="inline-flex min-h-11 items-center font-bold text-frambuesa-oscuro underline underline-offset-4"
            >
              Volver a la carta
            </Link>

            <div className="mt-6 grid items-start gap-10 md:grid-cols-2 lg:gap-16">
              <div className="relative aspect-square overflow-hidden rounded-2xl bg-rosa">
                {foto && (
                  <Image
                    src={foto.src}
                    alt={foto.alt}
                    fill
                    preload
                    placeholder="blur"
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="md:pt-4">
                <p className="font-bold text-frambuesa-oscuro">{linea.nombre}</p>
                <h1 id="producto-t" className="titulo mt-2 text-5xl text-frambuesa sm:text-6xl">
                  {p.nombre}
                </h1>
                <p className="mt-5 max-w-prose text-lg">{p.descripcion}</p>
                <p className="mt-3 max-w-prose text-cacao-suave">
                  Se prepara en el momento, frente a tus invitados. Servicio base de 3 horas, con montaje y desmontaje
                  incluidos. La foto es referencial.
                </p>
                <Variantes producto={p} />
              </div>
            </div>
          </div>
        </section>

        {otros.length > 0 && (
          <section aria-labelledby="otros-t" className="bg-rosa py-16 sm:py-20">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <h2 id="otros-t" className="titulo text-3xl sm:text-4xl">
                Más de {linea.nombre.toLowerCase()}
              </h2>
              <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-5">
                {otros.map((o) => {
                  const f = fotosProducto[o.id];
                  return (
                    <li key={o.id}>
                      <Link href={`/productos/${o.id}`} className="group block text-center">
                        <span className="relative mx-auto block aspect-square w-full max-w-40 overflow-hidden rounded-full bg-crema shadow-md shadow-frambuesa-oscuro/15">
                          {f && (
                            <Image
                              src={f.src}
                              alt=""
                              fill
                              placeholder="blur"
                              sizes="160px"
                              className="object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          )}
                        </span>
                        <span className="titulo mt-3 block text-xl group-hover:text-frambuesa-oscuro">{o.nombre}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        )}
      </main>

      <Footer />

      <BotonWsp className="fixed right-4 bottom-4 z-50 shadow-lg shadow-cacao/25">Cotizar</BotonWsp>
    </>
  );
}
