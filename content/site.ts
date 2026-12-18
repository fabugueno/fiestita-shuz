// Contenido de la landing en un solo lugar.
// shortcut: datos en archivo, no en base de datos; reemplazar por lecturas de Prisma cuando exista el panel (RF-L02, RF-L10).

export const sitio = {
  nombre: "Fiestitas Shuz",
  // PENDIENTE: número confirmado por el negocio, con código de país (ej. "56912345678").
  whatsapp: "",
  mensaje: "¡Hola Fiestitas Shuz! Quiero cotizar para mi evento.",
  descripcion:
    "Carritos de comida rápida y máquinas de helados soft, granizados, algodón de azúcar y palomitas para tu evento en el Valle de Aconcagua.",
};

// variantes: tipos o sabores que se ofrecen. Con `opciones` vacío, la página del producto pide consultarlos por WhatsApp.
export type Variantes = { titulo: string; opciones: string[] };
export type Producto = { id: string; nombre: string; descripcion: string; activo: boolean; variantes?: Variantes };

export const lineas: { id: string; nombre: string; bajada: string; productos: Producto[] }[] = [
  {
    id: "comida",
    nombre: "Carritos de comida rápida",
    bajada: "Dos carritos que preparan todo al momento, frente a tus invitados.",
    productos: [
      {
        id: "completo",
        nombre: "Completos",
        descripcion: "Italianos o con los agregados que quieras. Normales o mini.",
        activo: true,
        variantes: { titulo: "Tipos", opciones: ["Clásico", "Italiano"] },
      },
      {
        id: "hamburguesa",
        nombre: "Hamburguesas",
        descripcion: "Armadas al momento en el carrito.",
        activo: true,
        variantes: { titulo: "Tipos", opciones: ["Italiana", "Americana"] },
      },
      { id: "churrasco", nombre: "Churrascos", descripcion: "Carne a la plancha, recién hecha.", activo: true },
      { id: "empanada", nombre: "Empanadas", descripcion: "Calentitas y fáciles de comer de pie.", activo: true },
      { id: "salchipapas", nombre: "Salchipapas", descripcion: "Papas fritas con salchicha para compartir.", activo: true },
      { id: "papas", nombre: "Papas fritas", descripcion: "Crujientes y recién salidas.", activo: true },
    ],
  },
  {
    id: "maquinas",
    nombre: "Máquinas para la fiesta",
    bajada: "Lo dulce y lo helado, servido en el momento.",
    productos: [
      // PENDIENTE: sabores reales de helados y granizados.
      {
        id: "helado",
        nombre: "Helados soft",
        descripcion: "Helado cremoso servido al instante.",
        activo: true,
        variantes: { titulo: "Sabores", opciones: [] },
      },
      {
        id: "granizado",
        nombre: "Granizados",
        descripcion: "Bien helados y de colores.",
        activo: true,
        variantes: { titulo: "Sabores", opciones: [] },
      },
      { id: "algodon", nombre: "Algodón de azúcar", descripcion: "Nubes de azúcar hechas frente a los niños.", activo: true },
      { id: "palomitas", nombre: "Palomitas", descripcion: "Recién reventadas y calentitas.", activo: true },
    ],
  },
];

// Opciones del selector "Tipo de evento" en Arma tu fiesta.
export const tiposEvento = [
  "Cumpleaños",
  "Matrimonio",
  "Evento de empresa",
  "Colegio",
  "Institución o comunidad",
  "Fiesta familiar",
];

// PENDIENTE: enlaces reales. Un enlace vacío oculta su ícono en el pie; WhatsApp usa sitio.whatsapp.
export const redes = {
  instagram: "",
  facebook: "",
};

// Videos del hero. shortcut: clips de Pexels (licencia Pexels, sin atribución obligatoria) como ejemplo;
// reemplazar por videos propios de los carritos y agregar poster (imagen .jpg) a cada uno.
// Fuentes: pexels.com/video/35876717 (Mariano Quintero), /8523314 (RDNE Stock project), /15566659 (khanhhoangminh).
// Se reproducen en este orden.
export type VideoHero = { id: string; src: string; poster?: string };
export const videosHero: VideoHero[] = [
  { id: "palomitas", src: "/videos/carrito.mp4" },
  { id: "completos", src: "/videos/completos.mp4" },
  { id: "algodon", src: "/videos/dulces.mp4" },
];

export const comunas = ["San Felipe", "Santa María", "Los Andes", "Putaendo", "Panquehue", "Catemu", "Llay Llay"];

// Respuestas a validar con el negocio (montaje y electricidad).
export const faq: { pregunta: string; respuesta: string }[] = [
  {
    pregunta: "¿Cuánto dura el servicio?",
    respuesta: "El servicio base dura 3 horas desde que empezamos a atender.",
  },
  {
    pregunta: "¿Puedo sumar más horas?",
    respuesta: "Sí. Cada hora adicional tiene un valor extra que te indicamos al cotizar.",
  },
  {
    pregunta: "¿Quién se encarga del montaje?",
    respuesta: "Nosotros. Llegamos antes de la hora acordada, montamos, atendemos y desmontamos al terminar.",
  },
  {
    pregunta: "¿Qué necesitan en el lugar?",
    respuesta:
      "Un espacio para instalar el carrito o la máquina y un enchufe cercano. Cuéntanos cómo es el lugar y lo coordinamos.",
  },
  {
    pregunta: "¿Cuánto cuesta?",
    respuesta:
      "Depende de los servicios, la cantidad de invitados y la comuna. Escríbenos por WhatsApp y te enviamos la cotización.",
  },
];

// Promociones vigentes (RF-L07). El banner aparece solo entre inicio y fin. Fechas ISO con zona horaria de Chile.
export type Promo = { texto: string; inicio: string; fin: string };
export const promos: Promo[] = [];
