// Todo el contenido editable del sitio vive aquí.

export const SITIO = 'https://emilianolopez.click'

export const contacto = {
  nombre: 'Emiliano López Meza',
  email: 'emyfox117@gmail.com',
  whatsapp: 'https://wa.me/527838329484',
  github: 'https://github.com/EmyFox',
  linkedin: 'https://www.linkedin.com/in/emiliano-l%C3%B3pez-meza-b05654292/',
  cv: '/CV-Emiliano-Lopez-Meza.pdf',
}

/** Simbología del diagrama de proceso (ASME), la que se usa en ingeniería industrial. */
export type TipoPaso = 'operacion' | 'transporte' | 'inspeccion' | 'almacen'
export type Paso = { tipo: TipoPaso; texto: string }

export type Imagen = {
  archivo: string
  anchos: number[]
  ancho: number
  alto: number
  alt: string
}

export const imagenes = {
  checkfox: {
    archivo: 'checkfox', anchos: [800, 1600], ancho: 1600, alto: 1000,
    alt: 'Portada de CheckFox con un reactivo de Ingeniería Industrial resuelto paso a paso',
  },
  checkfoxMovil: {
    archivo: 'checkfox-movil', anchos: [390], ancho: 390, alto: 844,
    alt: 'CheckFox en un teléfono, con una pregunta de comprensión lectora',
  },
  solicitud: {
    archivo: 'solicitud', anchos: [800, 1600], ancho: 1600, alto: 1000,
    alt: 'Primer paso de Solicitud 3006: subir el comprobante de pago',
  },
  kairos: {
    archivo: 'kairos', anchos: [392], ancho: 392, alto: 280,
    alt: 'Logotipo de Kairos',
  },
  hud: {
    archivo: 'hud', anchos: [800, 1600, 1920], ancho: 1920, alto: 1080,
    alt: 'HUD de OBS FOX con marcador, objetivos y estadísticas de los diez jugadores, sobre un fondo de prueba',
  },
  leonesEquipo: {
    archivo: 'leones-equipo', anchos: [800, 1600], ancho: 1600, alto: 1200,
    alt: 'Jugadores y organizadores del torneo reunidos en el ID Center de la Anáhuac',
  },
  leonesPublico: {
    archivo: 'leones-publico', anchos: [800, 1400], ancho: 1400, alto: 1050,
    alt: 'Estudiantes sentados en el ID Center durante el torneo',
  },
  leonesCabina: {
    archivo: 'leones-cabina', anchos: [800, 1400], ancho: 1400, alto: 1050,
    alt: 'Cabina de la transmisión, con dos personas frente a la laptop, el micrófono y el monitor',
  },
  leonesPantalla: {
    archivo: 'leones-pantalla', anchos: [800, 1600], ancho: 1600, alto: 1200,
    alt: 'Público viendo una partida de League of Legends en el video wall del ID Center',
  },
  sigad: {
    archivo: 'sigad', anchos: [800, 1400], ancho: 1400, alto: 635,
    alt: 'Panel de SIGAD con dos cronómetros de torneo corriendo al mismo tiempo',
  },
  manualMezclador: {
    archivo: 'manual-mezclador', anchos: [612], ancho: 612, alto: 793,
    alt: 'Página del manual del mezclador de audio, con los canales señalados',
  },
  manualProyeccion: {
    archivo: 'manual-proyeccion', anchos: [612], ancho: 612, alto: 791,
    alt: 'Manual de conexión al proyector del salón de maestría',
  },
  manualScreenbeam: {
    archivo: 'manual-screenbeam', anchos: [612], ancho: 612, alto: 794,
    alt: 'Guía ilustrada para proyectar desde Windows con ScreenBeam',
  },
  retrato: {
    archivo: 'retrato', anchos: [480, 760, 1100], ancho: 786, alto: 898,
    alt: 'Emiliano López Meza con toga y banda naranja de la Universidad Anáhuac',
  },
  minion: {
    archivo: 'minion', anchos: [280, 520], ancho: 850, alto: 1023,
    alt: '',
  },
} satisfies Record<string, Imagen>

export const procesos = {
  tramite: [
    { tipo: 'transporte', texto: 'El alumno sube su comprobante' },
    { tipo: 'operacion', texto: 'Anota datos y materias' },
    { tipo: 'inspeccion', texto: 'La app valida cada campo' },
    { tipo: 'operacion', texto: 'Genera el PDF en una hoja' },
    { tipo: 'transporte', texto: 'Sale por WhatsApp' },
  ],
  clase: [
    { tipo: 'operacion', texto: 'Elige su licenciatura' },
    { tipo: 'operacion', texto: 'Resuelve con cronómetro' },
    { tipo: 'inspeccion', texto: 'Se califica por subárea' },
    { tipo: 'operacion', texto: 'Repasa cada explicación' },
    { tipo: 'almacen', texto: 'Queda en su historial' },
  ],
  transmision: [
    { tipo: 'transporte', texto: 'Llegan datos de la partida' },
    { tipo: 'operacion', texto: 'FastAPI arma el marcador' },
    { tipo: 'inspeccion', texto: 'Cabina revisa la previa' },
    { tipo: 'operacion', texto: 'OBS cambia de escena' },
    { tipo: 'transporte', texto: 'Sale al aire' },
  ],
  escolar: [
    { tipo: 'transporte', texto: 'El escáner lee el documento' },
    { tipo: 'operacion', texto: 'Se arma el expediente' },
    { tipo: 'almacen', texto: 'Se guarda en SQLite local' },
    { tipo: 'inspeccion', texto: 'Se fusiona y marca conflictos' },
    { tipo: 'almacen', texto: 'Se respalda en Firebase' },
  ],
} satisfies Record<string, Paso[]>

export const demostraciones: {
  id: string
  pestana: string
  proyecto: string
  barra: string
  imagen: Imagen
  pasos: Paso[]
}[] = [
  {
    id: 'tramite', pestana: 'Un trámite', proyecto: 'Solicitud 3006', barra: 'solicitud3006.online',
    imagen: imagenes.solicitud, pasos: procesos.tramite,
  },
  {
    id: 'clase', pestana: 'Una clase', proyecto: 'CheckFox', barra: 'checkfox.online/ingenieria-industrial',
    imagen: imagenes.checkfox, pasos: procesos.clase,
  },
  {
    id: 'transmision', pestana: 'Una transmisión', proyecto: 'OBS FOX', barra: '127.0.0.1:5173 · HUD en vivo',
    imagen: imagenes.hud, pasos: procesos.transmision,
  },
]

export const otrosProyectos: { nombre: string; texto: string; enlace?: { href: string; texto: string } }[] = [
  {
    nombre: 'Flujo de producción educativa con IA',
    texto: 'Un AGENTS.md y skills reutilizables para generar, adaptar y revisar materiales que terminan en Canvas.',
  },
  {
    nombre: 'FloryFomy',
    texto: 'Tienda en línea de productos y cursos de flores en foamy, con interfaz de plataforma educativa en React.',
    enlace: { href: 'https://floryfomy.com', texto: 'Visitar floryfomy.com' },
  },
  {
    nombre: 'Video wall del ID Center',
    texto: 'Panel en React y servidor en FastAPI para cambiar los anuncios de las pantallas del campus en tiempo real. Quedó en fase beta.',
    enlace: { href: 'https://www.youtube.com/watch?v=D8WnNhyibzs', texto: 'Ver la demostración en YouTube' },
  },
]

export const herramientas: { grupo: string; lista: string }[] = [
  { grupo: 'Interfaces', lista: 'React, TypeScript, JavaScript, HTML, CSS, Tailwind CSS y Vite' },
  { grupo: 'Servidor y datos', lista: 'Python, FastAPI, Flask, SQLite y Firebase' },
  { grupo: 'Escritorio', lista: 'Tauri con Rust y PyQt6' },
  { grupo: 'Pruebas', lista: 'Vitest, Playwright, unittest y node:test' },
  { grupo: 'Educación', lista: 'Canvas LMS y su API, y Brightspace' },
  { grupo: 'Agentes de IA', lista: 'OpenCode, Codex, AGENTS.md y skills' },
  { grupo: 'Entorno', lista: 'Git, GitHub, VS Code y Cloudflare Tunnel' },
  { grupo: 'Idiomas', lista: 'Español nativo e inglés B2' },
]
