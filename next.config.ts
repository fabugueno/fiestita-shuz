import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Las fotos de productos se suben desde el panel (hasta 4 MB); el límite por defecto de las acciones es 1 MB.
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
  // Fotos subidas desde el panel; las demás rutas locales siguen bloqueadas para el optimizador.
  images: { localPatterns: [{ pathname: "/fotos/**" }, { pathname: "/_next/static/media/**" }] },
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
