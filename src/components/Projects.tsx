// OfertasWebConDemos.jsx — Vitrina PRO con microinteracciones, previews y microinteracciones
// Stack: React + Tailwind + DaisyUI + Framer Motion + lucide-react
// - Animaciones suaves respetando prefers-reduced-motion
// - Tilt 3D SOLO en ofertas marcadas (mejor rendimiento)
// - Previews 16:9 por oferta (placeholders listos para reemplazar)
// - Panel de demo con skeleton shimmer + autoscroll
// - Barra de herramientas con botones "shiny" y conteo animado

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  BriefcaseBusiness,
  Images,
  ShoppingCart,
  CalendarClock,
  GraduationCap,
  Globe,
  ShieldCheck,
  Clock,
  MessageCircle,
  FileText,
  ChevronDown,
  ChevronRight,
  Filter,
  Star,
  Award,
  Sparkles as SparklesIcon,
  ExternalLink,
  ArrowLeft,
  LayoutList,
  Play,
  Search,
  Users,
} from "lucide-react";

/* ======================= OFERTAS (para vender) ======================= */
const OFFERS = [
  {
    key: "onepage",
    title: "Tarjeta de presentación",
    for: ["PYME", "Alumno"],
    short: "Una sola página clara con tu info y botón a WhatsApp.",
    benefits: [
      "Te encuentran con datos correctos.",
      "Contacto inmediato por WhatsApp.",
      "Se ve bien en celular y PC.",
    ],
    includes: [
      "1 página profesional",
      "Quién eres, servicios, fotos",
      "Botón WhatsApp + formulario simple",
      "SEO básico + carga rápida",
    ],
    addons: ["Dominio y hosting (opcionales)", "Correo empresarial"],
    time: "3–5 días",
    priceFrom: 2800,
    icon: BriefcaseBusiness,
    highlight: "Rápido",
    badgeTone: "badge-success",
  demoKey: "onepage",
    tilt: false,
    preview: "https://picsum.photos/seed/onepage/960/540",
  },
  {
    key: "catalogo",
    title: "Catálogo sin carrito",
    for: ["PYME"],
    short: "Muestra productos/menú con fotos, precios y reseñas.",
    benefits: [
      "Tus clientes ven todo sin escribir mil mensajes.",
      "Comparan precios y opciones fácil.",
      "Ideal para restaurantes/tiendas locales.",
    ],
    includes: [
      "5–8 secciones (inicio, productos, precios, reseñas, contacto)",
      "Galería optimizada",
      "Buscador y filtros simples",
      "SEO básico + analíticos",
    ],
    addons: ["Dominio/hosting", "Reseñas moderadas", "Panel de edición simple"],
    time: "1–2 semanas",
    priceFrom: 6900,
    icon: Images,
    highlight: "Popular",
    badgeTone: "badge-secondary",
  demoKey: "catalog", // usamos demo base de catálogo
    tilt: false,
    preview: "https://picsum.photos/seed/catalogo/960/540",
  },
  {
    key: "tienda",
    title: "Tienda en línea",
    for: ["PYME"],
    short: "Carrito, cobros (Mercado Pago/Stripe) e inventario.",
    benefits: [
      "Vendes 24/7 con pagos seguros.",
      "Recibos automáticos",
      "Control de inventario y pedidos",
    ],
    includes: [
      "Catálogo + carrito + checkout",
      "Integración de pagos",
      "Pedidos e inventario",
      "Correos de confirmación/estado",
    ],
    addons: ["Envíos", "Conexión Meta/Redes", "Capacitación express"],
    time: "2–4 semanas",
    priceFrom: 12900,
    icon: ShoppingCart,
    highlight: "Completo",
    badgeTone: "badge-accent",
  demoKey: "store",
    tilt: true,
    preview: "https://picsum.photos/seed/tienda/960/540",
  },
  {
    key: "reservas",
    title: "Reservas y citas",
    for: ["PYME"],
    short: "Agenda online con recordatorios automáticos.",
    benefits: [
      "Menos mensajes para coordinar",
      "Menos ausencias por recordatorios",
      "Calendario claro para tu equipo",
    ],
    includes: [
      "Calendario con horarios",
      "Reserva por servicio/profesional",
      "Recordatorios por correo",
      "Panel simple para mover citas",
    ],
    addons: ["Recordatorio WhatsApp*", "Anticipo", "Multi-sucursal"],
    time: "1–2 semanas",
    priceFrom: 8900,
    icon: CalendarClock,
    highlight: "Organiza tu tiempo",
    badgeTone: "badge-info",
  demoKey: "reservas",
    tilt: false,
    preview: "https://picsum.photos/seed/reservas/960/540",
  },
  {
    key: "portafolio",
    title: "Portafolio / Alumno",
    for: ["Alumno"],
    short: "Tu CV online con proyectos y descarga de PDF.",
    benefits: [
      "Te presentas profesional y diferente",
      "Compartible con reclutadores",
      "Fácil de actualizar",
    ],
    includes: [
      "Sobre mí, Habilidades, Proyectos, Contacto",
      "Descarga de CV en PDF",
      "SEO básico",
      "Diseño responsive",
    ],
    addons: ["Dominio con tu nombre", "Correo profesional", "Blog personal"],
    time: "2–4 días",
    priceFrom: 1900,
    icon: GraduationCap,
    highlight: "Económico",
    badgeTone: "badge-success",
  demoKey: "portfolio",
    tilt: false,
    preview: "https://picsum.photos/seed/portafolio/960/540",
  },
  {
    key: "nutricion",
    title: "App de Nutrición",
    for: ["PYME", "Alumno"],
    short: "Registro de comidas, metas, plan semanal y panel pro.",
    benefits: [
      "Seguimiento claro de hábitos",
      "Panel con métricas",
      "Funciona offline (PWA)",
    ],
    includes: [
      "Pacientes/Usuarios",
      "Plan semanal",
      "Métricas y reportes",
      "PWA (funciona offline)",
    ],
    addons: ["Export PDF/CSV", "Roles y permisos (RBAC)"],
    time: "1–2 semanas (demo base)",
    priceFrom: 8900,
    icon: Globe,
    highlight: "Demo lista",
    badgeTone: "badge-ghost",
    demoKey: "nutrition",
    tilt: true,
    preview: "https://picsum.photos/seed/nutricion/960/540",
  },
  {
    key: "minisocial",
    title: "Mini red social / Comunidad",
    for: ["PYME", "Alumno"],
    short: "Perfiles básicos, posts y reacciones ligeras.",
    benefits: [
      "Crea comunidad alrededor de tu marca",
      "Moderación simple",
      "Escalable a social completa",
    ],
    includes: [
      "Perfiles + feed básico",
      "Publicar texto/foto",
      "Likes y comentarios",
      "Panel mini de moderación",
    ],
    addons: ["Auth por Google", "Reseñas/ratings", "Badges/gamificación"],
    time: "1–2 semanas (MVP)",
    priceFrom: 5900,
    icon: Users,
    highlight: "Comunidad",
    badgeTone: "badge-warning",
  demoKey: "social",
    tilt: true,
    preview: "https://picsum.photos/seed/minisocial/960/540",
  },
];

/* ======== Comparador (Sí/No/Parcial) para visión rápida de alcance ======== */
const COMPARISON = [
  { key: "paginas", label: "Páginas incluidas" },
  { key: "whatsapp", label: "Botón WhatsApp" },
  { key: "form", label: "Formulario de contacto" },
  { key: "galeria", label: "Galería de fotos" },
  { key: "carrito", label: "Carrito y pagos" },
  { key: "reservas", label: "Reservas/Agenda" },
  { key: "blog", label: "Blog / Noticias" },
  { key: "admin", label: "Edición de contenido" },
  { key: "seo", label: "SEO básico" },
];

const COMPARISON_MATRIX: Record<string, Record<string, string>> = {
  onepage:     { paginas: "1",    whatsapp: "Sí", form: "Sí", galeria: "Básica", carrito: "—", reservas: "—", blog: "—",        admin: "—",    seo: "Sí" },
  catalogo:    { paginas: "5–8",  whatsapp: "Sí", form: "Sí", galeria: "Sí",     carrito: "—", reservas: "—", blog: "Opcional", admin: "Simple", seo: "Sí" },
  tienda:      { paginas: "8–12", whatsapp: "Sí", form: "Sí", galeria: "Sí",     carrito: "Sí", reservas: "—", blog: "Opcional", admin: "Sí",     seo: "Sí" },
  reservas:    { paginas: "4–6",  whatsapp: "Sí", form: "Sí", galeria: "—",      carrito: "Opc.", reservas: "Sí", blog: "—",     admin: "Sí",     seo: "Sí" },
  portafolio:  { paginas: "3–5",  whatsapp: "Sí", form: "Sí", galeria: "Sí",     carrito: "—", reservas: "—", blog: "Opcional",  admin: "—",      seo: "Sí" },
  nutricion:   { paginas: "6–10", whatsapp: "Sí", form: "Sí", galeria: "—",      carrito: "—", reservas: "—", blog: "—",         admin: "Sí",     seo: "Sí" },
  minisocial:  { paginas: "4–6",  whatsapp: "Sí", form: "Sí", galeria: "Opc.",   carrito: "—", reservas: "—", blog: "Opcional",  admin: "Sí",     seo: "Sí" },
};

/* ======================= ErrorBoundary para DEMOS ======================= */
class DemoErrorBoundary extends React.Component<React.PropsWithChildren<{}>, { hasError: boolean; error: any }> {
  constructor(props: React.PropsWithChildren<{}>) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(err: any) {
    return { hasError: true, error: err };
  }
  componentDidCatch(err: any) {
    console.error("Demo render error", err);
  }
  render() {
    if (this.state.hasError) {
      return <div className="p-6 text-center text-error">Error al renderizar el demo.</div>;
    }
    return this.props.children;
  }
}

/* ======================= Animations & helpers ======================= */
const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } } as const;
const item = { hidden: { y: 10, opacity: 0 }, show: { y: 0, opacity: 1, transition: { duration: 0.4, ease: "easeOut" } } } as const;
const mxn = (n: number) => n.toLocaleString("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });

function Badge({ children, tone = "badge-ghost" }: { children: React.ReactNode; tone?: string }) {
  return <span className={`badge ${tone} badge-sm`}>{children}</span>;
}

/* ======================= Efecto de fondo (Aurora) ======================= */
function AuroraBackground() {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <motion.div
        className="absolute -top-24 left-1/4 h-72 w-72 rounded-full blur-3xl"
        style={{ background: "radial-gradient(40% 40% at 50% 50%, hsl(var(--p)/.35) 0%, transparent 80%)" }}
        animate={{ x: [0, 40, -20, 0], y: [0, -20, 30, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
      />
      <motion.div
        className="absolute top-1/3 right-1/4 h-80 w-80 rounded-full blur-3xl"
        style={{ background: "radial-gradient(40% 40% at 50% 50%, hsl(var(--s)/.35) 0%, transparent 80%)" }}
        animate={{ x: [0, -30, 10, 0], y: [0, 20, -25, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
      />
      <motion.div
        className="absolute bottom-0 left-10 h-72 w-72 rounded-full blur-3xl"
        style={{ background: "radial-gradient(40% 40% at 50% 50%, hsl(var(--a)/.30) 0%, transparent 80%)" }}
        animate={{ x: [0, 20, -10, 0], y: [0, 10, -15, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
      />
    </div>
  );
}

/* ======================= Botón con brillo (shiny) ======================= */
function ShinyButton({ className = "", children, ...props }: React.ComponentProps<'button'>) {
  return (
    <button
      {...props}
      className={`relative overflow-hidden btn ${className}`}
    >
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
      {/* sheen */}
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-1 bg-gradient-to-r from-transparent via-white/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{ transform: "skewX(-20deg)" }}
      />
    </button>
  );
}

/* ======================= Chips animadas ======================= */
function SoftBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-base-300/60 bg-base-100/60 px-2.5 py-1 text-xs">
      <SparklesIcon className="h-3.5 w-3.5" /> {children}
    </span>
  );
}

/* ======================= Cards ======================= */
function OfferCard({ data, reducedMotion, onOpenDemo }: { data: any; reducedMotion: boolean; onOpenDemo: (key: string) => void; }) {
  const Icon = data.icon || BriefcaseBusiness;

  const Card = (
    <div className="relative rounded-2xl p-[1px] bg-gradient-to-br from-base-content/10 via-transparent to-base-content/10 dark:from-white/10 dark:to-white/10">
      <div className="relative overflow-hidden rounded-2xl border border-base-300/70 dark:border-white/10 bg-base-200/70 shadow-xl backdrop-blur">
        <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-primary/40 via-secondary/40 to-accent/40" />

        {/* PREVIEW 16:9 */}
        <div className="relative w-full pt-[56%]">
          <img
            src={data.preview || `https://picsum.photos/seed/${encodeURIComponent(data.key)}/960/540`}
            alt={`Preview ${data.title}`}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-base-200/70 via-transparent to-transparent" />
        </div>

        {/* highlight shimmer */}
        <div className="pointer-events-none absolute -inset-x-4 -top-1 h-24 bg-gradient-to-b from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

        <div className="p-6 space-y-5">
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="inline-flex items-center gap-3 min-w-0">
              <span className="relative inline-grid h-11 w-11 shrink-0 place-items-center rounded-xl">
                <span className="absolute -inset-[1px] rounded-xl bg-gradient-to-br from-primary/40 to-accent/40 opacity-60" aria-hidden />
                <span className="relative inline-grid h-full w-full place-items-center rounded-xl bg-base-100 ring-1 ring-base-300/70 dark:ring-white/10">
                  <Icon className="h-5 w-5 opacity-80" />
                </span>
              </span>
              <div className="min-w-0">
                <h3 id={`title-${data.key}`} className="text-lg font-semibold leading-tight break-words">
                  {data.title}
                </h3>
                <p className="text-xs rf-subtle">Para: {data.for.join(" • ")}</p>
              </div>
            </div>
            {data.highlight && (
              <Badge tone={data.badgeTone}>
                <Star className="h-3 w-3 mr-1" />{data.highlight}
              </Badge>
            )}
          </div>

          {/* Resumen */}
          <p className="text-sm leading-relaxed rf-muted">{data.short}</p>

          {/* Beneficios */}
          <div className="rounded-xl border border-base-300/70 dark:border-white/10 bg-base-100/50 p-3">
            <div className="text-xs rf-subtle mb-2 inline-flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5" /> ¿Por qué te conviene?
            </div>
            <ul className="space-y-1.5 text-sm">
              {data.benefits.map((b: string, i: number) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-primary/70" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Incluye / Extras */}
          <div className="grid md:grid-cols-2 gap-3">
            <div className="rounded-xl border border-base-300/70 dark:border-white/10 bg-base-100/50 p-3">
              <div className="text-xs rf-subtle mb-2 inline-flex items-center gap-1">
                <Award className="h-3.5 w-3.5" /> ¿Qué incluye?
              </div>
              <ul className="space-y-1.5 text-sm">
                {data.includes.map((x: string, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-secondary/70" />
                    <span>{x}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-base-300/70 dark:border-white/10 bg-base-100/50 p-3">
              <div className="text-xs rf-subtle mb-2 inline-flex items-center gap-1">
                <SparklesIcon className="h-3.5 w-3.5" /> Extras (opcionales)
              </div>
              <ul className="space-y-1.5 text-sm">
                {data.addons.map((x: string, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-accent/70" />
                    <span>{x}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="text-sm flex items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-4 w-4 opacity-80" /> {data.time}
              </span>
            </div>
            <div className="flex gap-2">
              {data.demoKey && (
                <ShinyButton
                  className="btn-primary btn-sm group"
                  onClick={() => onOpenDemo(data.demoKey)}
                  aria-label={`Ver demo de ${data.title}`}
                >
                  <Play className="h-4 w-4" /> Ver demo
                </ShinyButton>
              )}
              <a className="btn btn-ghost btn-sm gap-2" href="#ejemplos" aria-label={`Ver ejemplos de ${data.title}`}>
                <FileText className="h-4 w-4" /> Ver ejemplos
              </a>
              <a
                className="btn btn-ghost btn-sm gap-2"
                href="https://wa.me/5210000000000?text=Hola,%20quiero%20cotizar%20mi%20sitio%20web."
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle className="h-4 w-4" /> Cotizar
              </a>
            </div>
          </div>

          {/* Chips de confianza */}
          <div className="pt-1 flex flex-wrap gap-2">
            {data.highlight && <SoftBadge>Entrega {data.time}</SoftBadge>}
            <SoftBadge>Responsive</SoftBadge>
            <SoftBadge>SEO básico</SoftBadge>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <motion.article
      variants={item}
      whileHover={reducedMotion ? undefined : { y: -4 }}
      className="group relative outline-none"
      tabIndex={0}
      role="article"
      aria-labelledby={`title-${data.key}`}
    >
      <div className="relative">{Card}</div>
    </motion.article>
  );
}

// Small Item + SimpleExplainer helpers used in the page below
function Item({ id, icon: Ico, title, children }: { id: string; icon: any; title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl border border-base-300/70 dark:border-white/10 p-4">
      <div className="flex items-start gap-3">
        <Ico className="h-5 w-5 opacity-80 mt-1" />
        <div className="grow">
          <div className="flex items-center gap-2">
            <h4 className="font-semibold">{title}</h4>
            <button className="ml-auto btn btn-ghost btn-xs" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls={id}>
              {open ? <ChevronDown /> : <ChevronRight />}
            </button>
          </div>
          {open && <div id={id} className="mt-2 text-sm rf-muted">{children}</div>}
        </div>
      </div>
    </div>
  );
}

function SimpleExplainer() {
  return (
    <div className="grid lg:grid-cols-3 gap-4">
      <Item id="quees" icon={Globe} title="¿Qué es una página web? (fácil)">
        <ul className="space-y-1.5">
          <li>• <b>Tu local en internet</b>: quién eres y qué ofreces.</li>
          <li>• <b>Tu escaparate</b>: fotos, precios, menú o servicios.</li>
          <li>• <b>Tu botón para vender</b>: WhatsApp, formulario o pagos.</li>
        </ul>
      </Item>
      <Item id="quene" icon={ExternalLink} title="¿Qué necesito para tenerla?">
        <ul className="space-y-1.5">
          <li>• <b>Dominio</b>: tu nombre (.com/.com.mx)</li>
          <li>• <b>Hosting</b>: dónde vive tu sitio</li>
          <li>• <b>Contenido</b>: fotos y textos claros</li>
        </ul>
        <p className="mt-2">Si quieres, yo te ayudo con dominio/hosting y te asesoro con el contenido.</p>
      </Item>
      <Item id="flujo" icon={LayoutList} title="¿Cómo trabajamos (4 pasos)?">
        <ol className="list-decimal list-inside space-y-1.5">
          <li>Brief de 15–30 min</li>
          <li>Propuesta + tiempos/costo</li>
          <li>Construcción + ajustes</li>
          <li>Publicación + mini-capacitación</li>
        </ol>
      </Item>
    </div>
  );
}

/* ======================= Comparador ======================= */
function ComparisonTable({ visible, setVisible }: { visible: boolean; setVisible: (v: boolean) => void }) {
  const keys = OFFERS.map((o) => o.key);
  if (!visible) {
    return (
      <button className="btn btn-ghost btn-sm gap-2" onClick={() => setVisible(true)}>
        <Filter className="h-4 w-4" /> Ver comparador
      </button>
    );
  }
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="rounded-2xl border border-base-300/70 dark:border-white/10 overflow-x-auto">
      <table className="table table-zebra text-sm">
        <thead>
          <tr>
            <th className="min-w-[180px]">Características</th>
            {OFFERS.map((o) => (
              <th key={o.key} className="min-w-[140px]">{o.title}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {COMPARISON.map((row) => (
            <tr key={row.key}>
              <td className="font-medium">{row.label}</td>
              {keys.map((k) => (
                <td key={k} className="align-top">
                  {COMPARISON_MATRIX[k]?.[row.key] ?? "—"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="p-3 text-xs rf-subtle">
        * Algunos extras (WhatsApp API, recordatorios, pasarelas de pago) requieren servicios de terceros.
      </div>
      <div className="p-3">
        <button className="btn btn-ghost btn-sm" onClick={() => setVisible(false)}>Ocultar comparador</button>
      </div>
    </motion.div>
  );
}

/* ======================= Panel de DEMO (con skeleton) ======================= */
function DemoSkeleton() {
  return (
    <div className="p-6 space-y-3">
      <div className="h-6 w-40 rounded bg-base-300/60 animate-pulse" />
      <div className="h-40 w-full rounded bg-base-300/60 animate-pulse" />
      <div className="grid grid-cols-3 gap-3">
        <div className="h-24 rounded bg-base-300/60 animate-pulse" />
        <div className="h-24 rounded bg-base-300/60 animate-pulse" />
        <div className="h-24 rounded bg-base-300/60 animate-pulse" />
      </div>
    </div>
  );
}

function DemoPanel({ mode, DemoComponent, loading, error, onBack }: { mode: string | null; DemoComponent: any; loading: boolean; error: string | null; onBack: () => void; }) {
  const titles: Record<string, string> = { nutrition: "Demo: App Nutrición", inventory: "Demo: Gestión de Inventarios", social: "Demo: Red Social / Comunidad" };
  if (!mode) return null;
  return (
    <div className="mb-8" id="demo">
      <div className="mb-4 flex items-center gap-2">
        <button className="btn btn-ghost btn-sm" onClick={onBack}><ArrowLeft className="h-4 w-4" /> Volver</button>
        <h3 className="text-lg font-semibold">{titles[mode] || "Demo"}</h3>
      </div>
      <div className="relative rounded-xl border border-base-300 bg-base-100 p-0 overflow-hidden">
        {/* borde animado sutil */}
        <div aria-hidden className="absolute -inset-[1px] rounded-xl bg-[conic-gradient(from_90deg,theme(colors.primary/15),theme(colors.secondary/15),theme(colors.accent/15),theme(colors.primary/15))] blur-xl" />
        <div className="relative">
          {loading ? (
            <DemoSkeleton />
          ) : error ? (
            <div className="p-6 text-sm text-center text-error">{error}</div>
          ) : DemoComponent ? (
            <div className="rounded-xl overflow-hidden">
              <DemoErrorBoundary>
                <DemoComponent />
              </DemoErrorBoundary>
            </div>
          ) : (
            <div className="p-6 text-center rf-subtle">Presiona “Ver demo”.</div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ======================= Página principal ======================= */
export default function OfertasWebConDemos() {
  const reducedMotion = useReducedMotion();
  const [query, setQuery] = useState("");
  const [audience, setAudience] = useState("Todos");
  const [showComparison, setShowComparison] = useState(false);

  // Estado de demos
  const [demoMode, setDemoMode] = useState<string | null>(null); // 'nutrition' | 'inventory' | 'social' | null
  const [DemoComponent, setDemoComponent] = useState<any>(null);
  const [demoError, setDemoError] = useState<string | null>(null);
  const [demoLoading, setDemoLoading] = useState(false);

  // Autoscroll a demo
  useEffect(() => {
    if (!demoMode) return;
    const el = document.getElementById("demo");
    if (el) el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  }, [demoMode, reducedMotion]);

  // Query params (opcional)
  useEffect(() => {
    try {
      const params = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
      const q = params.get("q"); const aud = params.get("aud");
      if (q) setQuery(q);
      if (aud) setAudience(aud);
    } catch {}
  }, []);
  useEffect(() => {
    try {
      const params = new URLSearchParams();
      if (query) params.set("q", query);
      if (audience !== "Todos") params.set("aud", audience);
      const q = params.toString();
      const url = q ? `?${q}` : window.location.pathname;
      window.history.replaceState({}, "", url);
    } catch {}
  }, [query, audience]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    return OFFERS.filter((o) => (audience === "Todos" ? true : o.for.includes(audience)))
      .filter((o) => (q ? (o.title + " " + o.short + " " + o.benefits.join(" ") + " " + o.includes.join(" ")).toLowerCase().includes(q) : true));
  }, [query, audience]);

  /* ========== Carga dinámica de DEMOS (mismas rutas que tu proyecto) ========== */
  const openDemo = useCallback(async (key: string) => {
    setDemoError(null);
    setDemoLoading(true);
    try {
      let Comp: any = null;
      if (key === "nutrition") {
        const mod = await import("./NutriPanelPro.jsx");
        Comp = (mod as any).default || mod;
        setDemoMode("nutrition");
      } else if (key === "inventory") {
        const mod = await import("./InventoryManagerPro.jsx");
        Comp = (mod as any).default || mod;
        setDemoMode("inventory");
      } else if (key === "onepage") {
        const mod = await import("./demos/OnepageDemo");
        Comp = (mod as any).default || mod;
        setDemoMode("onepage");
      } else if (key === "catalog") {
        const mod = await import("./demos/CatalogDemo");
        Comp = (mod as any).default || mod;
        setDemoMode("catalog");
      } else if (key === "store") {
        const mod = await import("./demos/StoreDemo");
        Comp = (mod as any).default || mod;
        setDemoMode("store");
      } else if (key === "reservas") {
        const mod = await import("./demos/ReservationsDemo");
        Comp = (mod as any).default || mod;
        setDemoMode("reservas");
      } else if (key === "portfolio") {
        const mod = await import("./demos/PortfolioDemo");
        Comp = (mod as any).default || mod;
        setDemoMode("portfolio");
      } else if (key === "social") {
        const mod = await import("./redsocial/demosocial");
        Comp = (mod as any).SocialDemo || (mod as any).default || mod;
        setDemoMode("social");
      }
      setDemoComponent(() => (typeof Comp === "function" ? Comp : null));
    } catch (err: any) {
      console.error("Failed loading demo:", err);
      setDemoError(
        key === "nutrition"
          ? "Falta la dependencia 'recharts'. Instálala con: npm install recharts --save"
          : "No se pudo cargar el demo."
      );
    } finally {
      setDemoLoading(false);
    }
  }, []);

  const closeDemo = () => {
    setDemoMode(null);
    setDemoComponent(null);
    setDemoError(null);
  };

  // Conteo animado de resultados
  const ResultCount = () => (
    <motion.span key={filtered.length} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="inline-block">
      {filtered.length}
    </motion.span>
  );

  return (
    <section id="ofertas" className="relative py-12 bg-gradient-to-b from-base-200/60 to-base-300/40">
      
      <div className="mx-auto max-w-7xl px-6">
        {/* HERO */}
        <div className="mb-8 md:mb-10 relative">
          <div className="inline-flex items-center gap-2 text-xs rf-subtle mb-2">
            <ShieldCheck className="h-4 w-4" /> Sitios claros que convierten
          </div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight">
            Sitios web para <span className="text-primary">PYMES</span> y <span className="text-secondary">alumnos</span> — explicado fácil
          </h1>
          <p className="mt-2 text-sm md:text-base rf-muted max-w-3xl">
            Elige un paquete, entiende qué incluye y mira una demo real cuando aplique.
          </p>
          {/* chips hero */}
          <div className="mt-4 flex flex-wrap gap-2">
            <SoftBadge>Entrega ágil</SoftBadge>
            <SoftBadge>Optimizado para móvil</SoftBadge>
            <SoftBadge>Dominio/hosting opcionales</SoftBadge>
          </div>
        </div>

        {/* EXPLICADOR */}
        <div className="mb-8">
          <SimpleExplainer />
        </div>

        {/* TOOLBAR */}
        <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="join">
            <span className="btn join-item btn-ghost btn-sm gap-2"><Filter className="h-4 w-4" /> Filtros</span>
            <select className="select join-item select-sm" value={audience} onChange={(e) => setAudience((e.target as HTMLSelectElement).value)} aria-label="Filtrar por audiencia">
              {["Todos", "PYME", "Alumno"].map((c) => (<option key={c} value={c}>{c}</option>))}
            </select>
          </div>
          <label className="input input-sm input-bordered hidden sm:flex items-center gap-2 max-w-md">
            <Search className="h-4 w-4 opacity-70" aria-hidden />
            <input type="text" className="grow" placeholder="Buscar paquete, beneficio o función…" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
        </div>

        {/* COMPARADOR */}
        <div className="mb-6">
          <ComparisonTable visible={showComparison} setVisible={setShowComparison} />
        </div>

        {/* PANEL DE DEMO (si hay) */}
        <DemoPanel mode={demoMode} DemoComponent={DemoComponent} loading={demoLoading} error={demoError} onBack={closeDemo} />

        {/* LISTA DE OFERTAS */}
        <div className="mb-3 text-xs rf-subtle" aria-live="polite">
          <ResultCount /> resultado{filtered.length !== 1 ? "s" : ""}
        </div>
        <motion.div variants={container} initial="hidden" animate="show" role="list" className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {filtered.map((p) => (
              <OfferCard key={p.key} data={p} reducedMotion={!!reducedMotion} onOpenDemo={openDemo} />
            ))}
          </AnimatePresence>
        </motion.div>

        {/* CTA FINAL */}
        <div className="mt-10 rounded-2xl border border-base-300/70 dark:border-white/10 bg-base-200/60 p-6 md:p-8 relative overflow-hidden">
          <div aria-hidden className="pointer-events-none absolute -inset-[1px] rounded-2xl bg-[conic-gradient(from_0deg,theme(colors.primary/10),theme(colors.secondary/10),theme(colors.accent/10),theme(colors.primary/10))] blur-2xl" />
          <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold">¿No sabes cuál elegir?</h3>
              <p className="text-sm rf-muted max-w-2xl">
                Escríbeme por WhatsApp y en 10 minutos te sugiero el paquete ideal según tu negocio o proyecto escolar.
              </p>
            </div>
            <ShinyButton className="btn-primary btn-lg group" onClick={() => window.open("https://wa.me/5210000000000?text=Hola,%20necesito%20ayuda%20para%20elegir%20mi%20sitio%20web.", "_blank")}> 
              <MessageCircle className="h-5 w-5" /> Hablar por WhatsApp
            </ShinyButton>
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-10">
          <h3 className="text-xl font-bold mb-3">Preguntas frecuentes</h3>
          <div className="join join-vertical w-full">
            {[
              { q: "¿El precio incluye dominio y hosting?", a: "Pueden añadirse como extra. Si ya tienes, uso los tuyos. Si no, te ayudo a contratar a tu nombre." },
              { q: "¿Puedo pagar en partes?", a: "Sí. Usualmente 50% inicio y 50% al publicar. Para alumnos puedo ajustar." },
              { q: "¿Qué pasa si después quiero cambiar fotos o precios?", a: "Dejo todo listo para cambios básicos. En paquetes con panel podrás editar tú; en otros, te enseño o lo hago por ti." },
              { q: "¿Cuánto tarda?", a: "Depende del paquete y de qué tan rápido tengamos textos/fotos. En cada tarjeta ves el tiempo estimado." },
              { q: "¿Y si no me gusta el diseño?", a: "Siempre muestro una propuesta y hacemos ajustes. La idea es que te represente y convierta clientes." },
            ].map((x, i) => (
              <div key={i} className="collapse collapse-arrow join-item border border-base-300/60">
                <input type="checkbox" defaultChecked={i === 0} />
                <div className="collapse-title text-base font-medium">{x.q}</div>
                <div className="collapse-content text-sm rf-muted">{x.a}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Nota */}
        <div className="mt-6 text-xs rf-subtle">
          Precios/tiempos estimados; pueden variar según alcance.<br />
          <b>Tip:</b> fotos reales y textos claros aceleran la entrega y mejoran resultados.
        </div>
      </div>
    </section>
  );
}

/* ======================= Estilos auxiliares (opcional) ======================= */
/*
En tu CSS global puedes añadir (o conservar):
.rf-subtle { color: hsl(var(--bc) / .7); }
.rf-muted  { color: hsl(var(--bc) / .85); }

Y esta utilidad opcional para animación de giro lenta:
@layer utilities {
  .animate-spin-slow { animation: spin 8s linear infinite; }
}
*/
