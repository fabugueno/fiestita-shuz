import type { Metadata, Viewport } from "next";
import { Quicksand, Righteous } from "next/font/google";
import { sitio } from "@/content/site";
import "./globals.css";

const righteous = Righteous({ variable: "--font-righteous", subsets: ["latin"], weight: "400" });
const quicksand = Quicksand({ variable: "--font-quicksand", subsets: ["latin"] });

export const metadata: Metadata = {
  title: `${sitio.nombre} | Carritos de comida y máquinas para fiestas en el Valle de Aconcagua`,
  description: sitio.descripcion,
  openGraph: { title: sitio.nombre, description: sitio.descripcion, locale: "es_CL", type: "website" },
};

export const viewport: Viewport = { themeColor: "#c2264e" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-CL" className={`${righteous.variable} ${quicksand.variable} antialiased`}>
      <body className="font-sans text-[1.0625rem] leading-relaxed font-medium">{children}</body>
    </html>
  );
}
