import type { Metadata } from "next";
import { Suspense } from "react";

// Panel interno: fuera de buscadores y sin vista previa en redes.
export const metadata: Metadata = {
  title: "Panel",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="min-h-dvh bg-crema">
      {/* El panel lee la sesión en cada pedido: todo se transmite detrás de este límite. */}
      <Suspense fallback={<p className="p-8 text-cacao-suave">Cargando…</p>}>{children}</Suspense>
    </div>
  );
}
