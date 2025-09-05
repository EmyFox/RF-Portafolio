import IMAGES from './imagenesstore.js';

export const FX = {
  MXN: 1,
  USD: 0.058,
  EUR: 0.053,
};

export const PRODUCTS = [
  {
    id: "ara-umbral-coat",
    name: "Abrigo Umbral",
    category: "Mujer",
    priceMXN: 22999,
    colors: ["Negro", "Arena"],
    sizes: ["XS", "S", "M", "L"],
    images: [IMAGES.look1, IMAGES.detail1],
    badges: ["Edición limitada"],
  },
  {
    id: "ara-seda-dress",
    name: "Vestido Seda Arquitectónica",
    category: "Mujer",
    priceMXN: 18999,
    colors: ["Marfil", "Negro"],
    sizes: ["XS", "S", "M", "L"],
    images: [IMAGES.look2, IMAGES.detail2],
    badges: ["Pre-orden"],
  },
  {
    id: "ara-cashmere-suit",
    name: "Sastre Cashmere",
    category: "Hombre",
    priceMXN: 24999,
    colors: ["Gris Carbón", "Azul Marino"],
    sizes: ["46", "48", "50", "52"],
    images: [IMAGES.look3, IMAGES.detail3],
    badges: ["Nueva temporada"],
  },
  {
    id: "ara-scarf",
    name: "Pañuelo de Seda 90",
    category: "Accesorios",
    priceMXN: 3999,
    colors: ["Borgoña", "Azul", "Marfil"],
    sizes: ["Única"],
    images: [IMAGES.detail2, IMAGES.detail1],
    badges: ["Top ventas"],
  },
  {
    id: "ara-loafer",
    name: "Mocasín Atelier",
    category: "Hombre",
    priceMXN: 9999,
    colors: ["Negro Pulido", "Cognac"],
    sizes: ["25", "26", "27", "28", "29"],
    images: [IMAGES.detail3, IMAGES.look3],
    badges: [],
  },
  {
    id: "ara-chemise",
    name: "Chemise Seda Mulberry",
    category: "Mujer",
    priceMXN: 7999,
    colors: ["Marfil", "Pizarra"],
    sizes: ["XS", "S", "M", "L"],
    images: [IMAGES.detail1, IMAGES.look2],
    badges: [],
  },
];

export const TEXTS = {
  shopLabel: "Shop",
  newArrivalsTitle: "New Arrivals",
  categories: ["Mujer", "Hombre", "Accesorios"],
};

export default { PRODUCTS, TEXTS, FX };
