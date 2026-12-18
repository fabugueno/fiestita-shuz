import { db } from "@/lib/db";

// Foto de una variante subida desde el panel. Mismo trato que /fotos/<producto>: la URL lleva ?v=<fecha>.
export async function GET(req: Request, { params }: RouteContext<"/fotos/variantes/[id]">) {
  const { id } = await params;
  const f = await db.fotoVariante.findUnique({ where: { varianteId: id } });
  if (!f) return new Response(null, { status: 404 });
  const versionada = new URL(req.url).searchParams.has("v");
  return new Response(new Uint8Array(f.datos), {
    headers: {
      "Content-Type": f.tipo,
      "Cache-Control": versionada ? "public, max-age=31536000, immutable" : "public, max-age=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
