/**
 * demosocial.data.js — MEGA PACK
 * Muchas fotos, avatares y perfiles para que nada quede en blanco.
 * Coloca este archivo junto al componente y usa:
 *   import { BRAND, STOCK, storiesSeed, postsSeed, chatsSeed, NAME_POOL, PROFILES, PROFILE_DEFAULT } from "./demosocial.data.js";
 *
 * Notas:
 * - Se generan cientos de URLs estables usando Picsum (seed) y Pravatar.
 * - Incluye gran pool de nombres y perfiles auto‑armados.
 */

// Marca
export const BRAND = { appName: "Foro León", handle: "@foroleon" };

// ===== Helpers =====
const range = (n, start = 1) => Array.from({ length: n }, (_, i) => i + start);
const pad = (n) => String(n).padStart(2, "0");
const nowMinusSec = (s) => new Date(Date.now() - s * 1000).toISOString();
const rand = (a) => a[Math.floor(Math.random() * a.length)];

// ===== Imágenes stock =====
// Avatares: pravatar (1..70) + algunos extras de Unsplash
const AVATAR_IDS = range(70, 1);
const AVATAR_UNSPLASH = [
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=512&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=512&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=512&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1527980965255-d3b416303d12?q=80&w=512&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1527980965255-8c9f8d2a0f9c?q=80&w=512&auto=format&fit=crop",
];

// Cuadradas/verticales: Picsum seed => 100% válidas (sin 404)
const SQ_SEEDS = range(240, 1).map((i) => `https://picsum.photos/seed/sq-${i}/1200/1200`);
const V_SEEDS  = range(160, 1).map((i) => `https://picsum.photos/seed/v-${i}/720/1280`);
const H_SEEDS  = range(120, 1).map((i) => `https://picsum.photos/seed/h-${i}/1200/800`);

export const STOCK = {
  avatars: [
    ...AVATAR_IDS.map((id) => `https://i.pravatar.cc/256?img=${id}`),
    ...AVATAR_UNSPLASH,
  ],
  squares: [
    // Unos de Unsplash al inicio para variedad
    "https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1535930749574-1399327ce78f?q=80&w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1520975922284-7b683dcf63a4?q=80&w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1519608425089-7f3bfa6f6bb8?q=80&w=1200&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1503264116251-35a269479413?q=80&w=1200&auto=format&fit=crop",
    ...SQ_SEEDS,
  ],
  verticals: [
    "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?q=80&w=1080&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1482192596544-9eb780fc7f66?q=80&w=1080&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=1080&auto=format&fit=crop",
    ...V_SEEDS,
  ],
  landscapes: H_SEEDS,
};

// ===== Nombres (gran pool) =====
export const NAME_POOL = [
  "Emy","Fox Dev","Rocket Team","Nydia","Ivana","Javi","Paty","Diego","Sof",
  "Ana","Luis","Camila","Mateo","Valentina","Santiago","Ximena","Fer","Leo",
  "Dani","Ari","Caro","Majo","Pau","Gus","Rafa","Beto","Migue","Alex",
  "Tania","Mar","Gaby","Paulina","Romina","Lau","Nico","Franco","Bruno","Vero",
  "Said","César","Cris","Sam","Isma","Jorge","Erick","Fabi","Alma","Noe",
  "Karla","Melissa","Lucía","Elena","Iker","Thiago","Gael","Emilia","Regina","Renata",
  "Sofía","Andrés","Sebas","Mariana","Julieta","Abril","Aitana","Iñaki","Marcos","Pablo",
  "Claudia","Bea","Iris","Olivia","Ariel","Pili","Ro","Fede","Manu","Guille",
];

// ===== Perfiles rápidos (nombre + avatar + bio) =====
export const PROFILES = NAME_POOL.slice(0, 80).map((name, i) => ({
  name,
  avatar: STOCK.avatars[i % STOCK.avatars.length],
  bio: `Hola, soy ${name} ✨`,
}));

// ===== Semillas =====
export const storiesSeed = range(48, 1).map((i) => ({
  id: `st${i}`,
  author: NAME_POOL[i % NAME_POOL.length],
  avatar: STOCK.avatars[i % STOCK.avatars.length],
  imageUrl: STOCK.verticals[i % STOCK.verticals.length],
  seen: i % 5 === 0,
}));

export const postsSeed = range(36, 1).map((i) => ({
  id: `p${i}`,
  author: NAME_POOL[(i * 3) % NAME_POOL.length],
  avatar: STOCK.avatars[(i * 7) % STOCK.avatars.length],
  imageUrls: [
    STOCK.squares[(i * 5) % STOCK.squares.length],
    ...(i % 3 ? [] : [STOCK.squares[(i * 5 + 1) % STOCK.squares.length]]),
    ...(i % 6 ? [] : [STOCK.squares[(i * 5 + 2) % STOCK.squares.length]]),
  ],
  caption: `Post #${i} en Foro León 📸`,
  likes: Math.floor(Math.random() * 500) + 10,
  timeISO: nowMinusSec(300 * i + Math.floor(Math.random() * 200)),
  comments: [
    {
      id: `c${i}-1`,
      author: NAME_POOL[(i * 11) % NAME_POOL.length],
      content: "¡Brutal!",
      timeISO: nowMinusSec(300 * i + 100),
      likes: Math.floor(Math.random() * 20),
    },
    ...(i % 4 === 0
      ? [
          {
            id: `c${i}-2`,
            author: NAME_POOL[(i * 13) % NAME_POOL.length],
            content: "Se ve increíble 🔥",
            timeISO: nowMinusSec(300 * i + 50),
            likes: Math.floor(Math.random() * 15),
          },
        ]
      : []),
  ],
}));

export const chatsSeed = NAME_POOL.slice(0, 16).map((name, i) => ({
  id: `ch${i + 1}`,
  name,
  avatar: STOCK.avatars[(i * 9) % STOCK.avatars.length],
  unread: i % 3 === 0 ? 1 + (i % 2) : 0,
  messages: [
    {
      id: `m${i + 1}-1`,
      from: "ellos",
      text: i % 2 ? "¿Viste el nuevo diseño?" : "LCP volando ✈️",
      timeISO: nowMinusSec(600 * (i + 1)),
    },
    ...(i % 4 === 0
      ? [
          {
            id: `m${i + 1}-2`,
            from: "yo",
            text: "Sí, quedó fino 💅",
            timeISO: nowMinusSec(600 * (i + 1) - 120),
          },
        ]
      : []),
  ],
}));

// Perfil por defecto del usuario local
export const PROFILE_DEFAULT = {
  name: "Tú",
  bio: "Construyendo Foro León 🚀",
  avatar: STOCK.avatars[3],
};

// ===== Aliases legacy (por compatibilidad con código existente) =====
export const STOCK_IMAGES = STOCK;
export const STORIES_SEED = storiesSeed;
export const POSTS_SEED = postsSeed;
export const CHATS_SEED = chatsSeed;
