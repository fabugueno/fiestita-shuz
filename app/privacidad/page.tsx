import type { Metadata } from "next";
import Link from "next/link";
import { BotonWsp } from "@/components/BotonWsp";
import { sitio } from "@/content/site";

export const metadata: Metadata = { title: `Aviso de privacidad | ${sitio.nombre}` };

// Texto base a revisar por el negocio antes del lanzamiento (Ley 19.628 y Ley 21.719).
export default function Privacidad() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <Link href="/" className="font-bold underline underline-offset-4">
        Volver al inicio
      </Link>
      <h1 className="titulo mt-6 text-5xl">Aviso de privacidad y cookies</h1>
      <div className="mt-6 grid gap-4">
        <p>
          Este sitio no tiene formularios, no usa cookies y no guarda datos personales. Los servicios que agregas a tu
          cotización (por ejemplo, completos o helados) se guardan solo en tu navegador, para que no se pierdan al pasar
          de una página a otra; nunca se envían a nosotros. Puedes quitarlos desmarcándolos en “Arma tu fiesta”. La
          fecha, la comuna y los invitados no se guardan: solo sirven para escribir tu mensaje de WhatsApp.
        </p>
        <p>
          Cuando nos escribes por WhatsApp, usamos tu nombre, tu teléfono y los datos de tu evento únicamente para
          preparar la cotización y coordinar el servicio. No los usamos para publicidad sin tu permiso.
        </p>
        <p>
          Puedes pedirnos en cualquier momento ver, corregir o borrar tus datos, por el mismo WhatsApp. La conversación
          también queda sujeta a la política de privacidad de WhatsApp.
        </p>
      </div>
      <BotonWsp className="mt-8" />
    </main>
  );
}
