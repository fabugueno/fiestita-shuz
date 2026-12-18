// Fotos referenciales de Wikimedia Commons, no son del negocio.
// shortcut: fotos de banco con licencia CC; reemplazar por fotos propias de los carritos antes del lanzamiento.
import type { StaticImageData } from "next/image";
import algodon from "./fotos/algodon.jpg";
import churrasco from "./fotos/churrasco.jpg";
import clasico from "./fotos/clasico.jpg";
import empanada from "./fotos/empanada.jpg";
import granizado from "./fotos/granizado.jpg";
import hamburguesa from "./fotos/hamburguesa.jpg";
import helado from "./fotos/helado.jpg";
import hero from "./fotos/hero.jpg";
import palomitas from "./fotos/palomitas.jpg";
import papas from "./fotos/papas.jpg";
import salchipapas from "./fotos/salchipapas.jpg";

export type Foto = {
  src: StaticImageData;
  alt: string;
  autor: string;
  licencia: string;
  licenciaUrl: string;
  fuente: string;
};

const BY2 = "https://creativecommons.org/licenses/by/2.0/";
const BYSA2 = "https://creativecommons.org/licenses/by-sa/2.0/";
const BYSA4 = "https://creativecommons.org/licenses/by-sa/4.0/";
const CC0 = "https://creativecommons.org/publicdomain/zero/1.0/";
const commons = (archivo: string) => `https://commons.wikimedia.org/wiki/File:${archivo}`;

export const fotoHero: Foto = {
  src: hero,
  alt: "Mano sosteniendo un completo italiano con palta, tomate y mayonesa",
  autor: "Paul Lowry",
  licencia: "CC BY 2.0",
  licenciaUrl: BY2,
  fuente: commons("Completo_italiano.jpg"),
};

// Clave: id del producto en content/site.ts
export const fotosProducto: Record<string, Foto> = {
  completo: {
    src: clasico,
    alt: "Completo con palta, mayonesa y mostaza",
    autor: "Bárb Santelices",
    licencia: "CC0",
    licenciaUrl: CC0,
    fuente: commons("Completo_italiano_-_Flickr_-_B%C3%A1rb_Santelices.jpg"),
  },
  hamburguesa: {
    src: hamburguesa,
    alt: "Hamburguesa con lechuga junto a papas fritas",
    autor: "Kurtkaiser",
    licencia: "CC0",
    licenciaUrl: CC0,
    fuente: commons("Cheeseburger_and_fries_2.jpg"),
  },
  churrasco: {
    src: churrasco,
    alt: "Churrasco con palta",
    autor: "Paul Lowry",
    licencia: "CC BY 2.0",
    licenciaUrl: BY2,
    fuente: commons("Churrasco_01.jpg"),
  },
  empanada: {
    src: empanada,
    alt: "Empanada de horno dorada",
    autor: "Basilicofresco",
    licencia: "CC BY-SA 4.0",
    licenciaUrl: BYSA4,
    fuente: commons("Empanada_mendocina_de_carne.jpg"),
  },
  salchipapas: {
    src: salchipapas,
    alt: "Plato de salchipapas",
    autor: "Josefito123",
    licencia: "CC BY-SA 4.0",
    licenciaUrl: BYSA4,
    fuente: commons("Salchipapas_20220704_121159.jpg"),
  },
  papas: {
    src: papas,
    alt: "Papas fritas recién hechas",
    autor: "Tony Webster",
    licencia: "CC BY-SA 2.0",
    licenciaUrl: BYSA2,
    fuente: commons("Truffle_oil_french_fries_(33024792848).jpg"),
  },
  helado: {
    src: helado,
    alt: "Helado soft saliendo de la máquina a un vaso",
    autor: "TexasFoodservice",
    licencia: "CC BY-SA 4.0",
    licenciaUrl: BYSA4,
    fuente: commons("Dispensing_soft_serve_from_a_commercial_soft_serve_machine.png"),
  },
  granizado: {
    src: granizado,
    alt: "Vaso de granizado verde con bombilla",
    autor: "Lemsipmatt",
    licencia: "CC BY-SA 2.0",
    licenciaUrl: BYSA2,
    fuente: commons("Lemon-Lime_Slush.jpg"),
  },
  algodon: {
    src: algodon,
    alt: "Máquina de algodón de azúcar armando una nube rosada",
    autor: "Salil Kumar Mukherjee",
    licencia: "CC BY-SA 4.0",
    licenciaUrl: BYSA4,
    fuente: commons("Cotton_Candy_Machine_1.jpg"),
  },
  palomitas: {
    src: palomitas,
    alt: "Máquina de palomitas iluminada de noche",
    autor: "Rennett Stowe",
    licencia: "CC BY 2.0",
    licenciaUrl: BY2,
    fuente: commons("Popcorn_Machine_(2704737482).jpg"),
  },
};
