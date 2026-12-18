import { NextResponse, type NextRequest } from "next/server";

// El panel vive en app/admin, pero solo se llega por /<ADMIN_SLUG>/... (secreto en .env).
// /admin y /api/auth responden 404 igual que cualquier página inexistente: no delatan que el panel existe.
const slug = process.env.ADMIN_SLUG;
const PUBLICAS = new Set(["/ingresar", "/recuperar", "/restablecer"]);
const COOKIES_SESION = ["fs.session_token", "__Secure-fs.session_token"];

function noExiste(req: NextRequest) {
  return NextResponse.rewrite(new URL("/__no-existe", req.url));
}

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/") || pathname.startsWith("/api/auth")) return noExiste(req);

  if (!slug || (pathname !== `/${slug}` && !pathname.startsWith(`/${slug}/`))) return NextResponse.next();

  const resto = pathname.slice(slug.length + 1) || "/";
  // Comprobación optimista: solo mira si hay cookie. La validación real está en lib/sesion.ts.
  if (!PUBLICAS.has(resto) && !COOKIES_SESION.some((c) => req.cookies.has(c))) {
    return NextResponse.redirect(new URL(`/${slug}/ingresar`, req.url));
  }

  const destino = req.nextUrl.clone();
  destino.pathname = `/admin${resto === "/" ? "" : resto}`;
  const res = NextResponse.rewrite(destino);
  res.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  res.headers.set("Cache-Control", "no-store");
  res.headers.set("Referrer-Policy", "no-referrer");
  return res;
}

export const config = {
  // Todo menos archivos estáticos.
  matcher: ["/((?!_next/static|_next/image|videos/|icon\\.png|apple-icon\\.png|.*\\.(?:png|jpg|jpeg|webp|svg|mp4|ico)$).*)"],
};
