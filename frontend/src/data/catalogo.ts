export type Servicio = {
  id: string;
  categoria: string;
  nombre: string;
  descripcion: string;
  desde: string;
  tiempo: string;
};

export const servicios: Servicio[] = [
  {
    id: "cel",
    categoria: "Celulares",
    nombre: "Pantallas, baterías y software",
    descripcion: "Cambio de pantalla, batería, puerto de carga y liberación de equipos.",
    desde: "$60.000",
    tiempo: "1–2 días",
  },
  {
    id: "pc",
    categoria: "Computadores",
    nombre: "Formateo y mantenimiento",
    descripcion: "Limpieza interna, cambio de disco a SSD, instalación de sistema operativo.",
    desde: "$80.000",
    tiempo: "1–3 días",
  },
  {
    id: "port",
    categoria: "Portátiles",
    nombre: "Diagnóstico y reparación",
    descripcion: "Cambio de teclado, bisagras, pantalla y optimización de rendimiento.",
    desde: "$70.000",
    tiempo: "2–4 días",
  },
  {
    id: "tv",
    categoria: "Televisores",
    nombre: "Reparación de panel y fuente",
    descripcion: "Diagnóstico de fuente de poder, tarjeta principal y panel de imagen.",
    desde: "$90.000",
    tiempo: "2–5 días",
  },
  {
    id: "imp",
    categoria: "Impresoras",
    nombre: "Limpieza y calibración",
    descripcion: "Desatasco de cabezales, cambio de tinta/tóner y configuración en red.",
    desde: "$50.000",
    tiempo: "1–2 días",
  },
];

export type Producto = {
  id: string;
  categoria: "Celulares" | "Computadores" | "Portátiles" | "Televisores" | "Parlantes" | "Cables";
  nombre: string;
  detalle: string;
  precio: string;
};

export const productos: Producto[] = [
  { id: "p1", categoria: "Celulares", nombre: "Gama media 128GB", detalle: "Cámara dual · huella lateral", precio: "$650.000" },
  { id: "p2", categoria: "Portátiles", nombre: "Portátil 8GB / 256GB SSD", detalle: "Ideal oficina y estudio", precio: "$1.450.000" },
  { id: "p3", categoria: "Televisores", nombre: 'Smart TV 43"', detalle: "Full HD · Android TV", precio: "$980.000" },
  { id: "p4", categoria: "Parlantes", nombre: "Parlante Bluetooth portátil", detalle: "12h de batería · resistente a salpicaduras", precio: "$120.000" },
  { id: "p5", categoria: "Computadores", nombre: "Torre gamer básica", detalle: "Ryzen 5 · 16GB · SSD 480GB", precio: "$2.100.000" },
  { id: "p6", categoria: "Cables", nombre: "Cable USB-C reforzado", detalle: "1.5m · carga rápida", precio: "$25.000" },
];

export const categoriasProductos = [
  "Todos",
  "Celulares",
  "Computadores",
  "Portátiles",
  "Televisores",
  "Parlantes",
  "Cables",
] as const;
