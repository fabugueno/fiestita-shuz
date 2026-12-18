"use client";

import { useEffect, useState, type ReactNode } from "react";

// Oculta el botón flotante mientras se ve el hero: ahí ya hay un botón de WhatsApp y el flotante tapaba los controles del video.
export function BotonFlotante({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("hero");
    if (!hero) return;
    const obs = new IntersectionObserver(([e]) => setVisible(!e.isIntersecting), { threshold: 0.15 });
    obs.observe(hero);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      className={`fixed right-4 bottom-4 z-50 transition-[opacity,translate] duration-200 ${visible ? "" : "pointer-events-none translate-y-3 opacity-0"}`}
      inert={!visible}
    >
      {children}
    </div>
  );
}
