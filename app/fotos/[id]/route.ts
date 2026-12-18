import { db } from "@/lib/db";

// Foto subida desde el panel. La URL pública lleva ?v=<fecha>: al cambiar la foto cambia la URL, así que puede cachearse un año.
export async function GET(req: Request, { params }: RouteContext<"/fotos/[id]">) {
  const { id } = await params;
  const f = await db.fotoProducto.findUnique({ where: { productoId: id } });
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
