import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BotonWsp } from "@/components/BotonWsp";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { FichaProducto } from "@/components/FichaProducto";
import { fotosProducto } from "@/content/fotos";
import { sitio } from "@/content/site";
import { catalogoPublico, productosDe } from "@/lib/catalogo";
import { DESCRIPCION_ESTANDAR } from "@/lib/productos";

async function buscar(id: string) {
  const lineas = await catalogoPublico();
  const linea = lineas.find((l) => l.productos.some((p) => p.id === id));
  const producto = linea?.productos.find((p) => p.id === id);
  if (!linea || !producto) return null;
  return { producto, linea, nombres: Object.fromEntries(productosDe(lineas).map((x) => [x.id, x.nombre])) };
}

// Una página estática por producto activo, generada en el build.
export async function generateStaticParams() {
  return productosDe(await catalogoPublico()).map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/productos/[id]">): Promise<Metadata> {
  const a = await buscar((await params).id);
  if (!a) return {};
  return {
    title: `${a.producto.nombre} para tu fiesta | ${sitio.nombre}`,
    description: `${a.producto.descripcion} ${a.linea.nombre} para eventos en el Valle de Aconcagua.`,
  };
}

export default async function ProductoPage({ params }: PageProps<"/productos/[id]">) {
  const a = await buscar((await params).id);
  if (!a) notFound();
  const { producto: p, linea, nombres } = a;
  const foto = fotosProducto[p.id];
  const otros = linea.productos.filter((x) => x.id !== p.id);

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

            <FichaProducto
              producto={p}
              lineaNombre={linea.nombre}
              foto={p.fotoUrl ? { src: p.fotoUrl, alt: `Foto de ${p.nombre}` } : foto ? { src: foto.src, alt: foto.alt } : null}
              textoBase={p.descripcionLarga ?? DESCRIPCION_ESTANDAR}
              nombres={nombres}
            />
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
                          {o.fotoUrl ? (
                            <Image
                              src={o.fotoUrl}
                              alt=""
                              fill
                              sizes="160px"
                              className="object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                          ) : (
                            f && (
                              <Image
                                src={f.src}
                                alt=""
                                fill
                                placeholder="blur"
                                sizes="160px"
                                className="object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            )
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
