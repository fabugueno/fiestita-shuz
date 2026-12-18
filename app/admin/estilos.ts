// Estilos compartidos entre páginas de servidor y componentes de cliente del panel.
// Viven fuera de ui.tsx ("use client"): una constante exportada desde ahí llega al servidor como referencia, no como texto.
export const entrada =
  "mt-1.5 block w-full min-h-12 rounded-xl border border-cacao/55 bg-white px-3.5 text-base text-cacao focus:border-frambuesa";
