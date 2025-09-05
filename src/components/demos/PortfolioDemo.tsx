// CVPanel.jsx — Browser CV v4.4 “Mono+ Sections” (Tailwind puro en contenido, marco DaisyUI)
// Objetivo: menos color, más secciones y adornos estáticos. Print limpio solo del módulo.
// Cambios:
// - Paleta por defecto MONO (grises); el color se usa solo en líneas/acento fino.
// - Nuevas secciones: Stack rápido, Soft Skills, Certificaciones, Publicaciones, Charlas, Voluntariado, Intereses, Testimonios.
// - Adornos: divisores con punto, bordes glow discretos, banda superior en cards de proyectos.
// - Barra de anclas sticky (solo pantalla) y botón Guardar PDF (solo #cv-print).
// - Hero más bajo y en gris; blobs/grids siguen pero con baja opacidad (solo pantalla).

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Mail, Phone, MapPin, Globe, Github, Linkedin, Download, FileText,
  Briefcase, GraduationCap, Wrench, Languages, Award, Circle, Search,
  Layers, Sparkles, Code, Star, Link as LinkIcon, Mic, BookOpen, Heart, Users, Quote
} from "lucide-react";

// ========================= CONFIG ACCENT =========================
const ACCENT_PRESETS = {
  mono:    { from: "#9CA3AF", via: "#6B7280", to: "#374151", label: "Mono" },
  anahuac: { from: "#F28C00", via: "#FFB84A", to: "#C86D00", label: "Anáhuac" },
  nord:    { from: "#88C0D0", via: "#81A1C1", to: "#5E81AC", label: "Nord" },
};
const DEFAULT_ACCENT = "mono";

// ========================= DATA (editable) =========================
const PROFILE = {
  name: "Emiliano López Meza",
  role: "Ingeniero Industrial · Frontend Developer",
  summary:
    "Frontend (React/Tailwind) enfocado en rendimiento (LCP≤1.8s), accesibilidad y UX. Experiencia en optimización de procesos, dashboards y apps web para PYMES y proyectos universitarios.",
  avatarUrl: new URL("./assets/yo.png", import.meta.url).href, // cambia si no existe
  location: "Xalapa, Veracruz, MX",
  phone: "+52 22 88 88 88 88",
  email: "emiliano@rocketfox.mx",
  website: "rocketfox.mx",
  github: "github.com/emylopezmeza",
  linkedin: "linkedin.com/in/emiliano-lopez-meza",
};

const KPIS = [
  { k: "Años", v: "4+", desc: "Experiencia combinada" },
  { k: "Proyectos", v: "25+", desc: "Web y académicos" },
  { k: "LCP", v: "≤1.8s", desc: "Core Web Vitals" },
];

const SKILLS = [
  { name: "React", level: 95 },
  { name: "Tailwind", level: 95 },
  { name: "TypeScript", level: 80 },
  { name: "Framer Motion", level: 85 },
  { name: "Firebase", level: 75 },
  { name: "Stripe", level: 70 },
  { name: "Node.js", level: 65 },
  { name: "REST", level: 80 },
];

const TOOLS = ["Figma", "SolidWorks", "PlantUML", "Overleaf/LaTeX", "Git", "FluidSIM"];
const METHODS = ["Lean", "5S", "VSM", "PERT/Gantt", "Hombre-Máquina", "FEFO"];

const EXPERIENCE = [
  {
    company: "RocketFox (Freelance)",
    role: "Frontend Developer / Industrial Engineering Projects",
    period: "2023 – Presente",
    bullets: [
      "Landing pages y apps web (React+Tailwind) orientadas a Core Web Vitals.",
      "Dashboards para PYMES (inventarios, reseñas, comparativos).",
      "Integración Stripe/Firebase y componentes accesibles con animación suave.",
    ],
  },
  {
    company: "Universidad Anáhuac Veracruz",
    role: "Proyectos académicos (Ing. Industrial)",
    period: "2021 – 2025",
    bullets: [
      "Simulaciones y documentación técnica (LaTeX, PlantUML, SolidWorks).",
      "Análisis de procesos: TOC, 5 Fuerzas, CRM, PERT/Gantt.",
      "Prototipos (ESP32, PCBs) y soluciones para talleres/labs.",
    ],
  },
];

const PROJECTS = [
  { name: "Foro León (Red social universitaria)", desc: "Feed, perfiles, moderación y accesibilidad AA+. Optimizada para rendimiento.", stack: ["React", "Tailwind", "Firebase"], tags: ["Frontend", "UX", "Realtime"], link: "#" },
  { name: "RocketFox Pokémon TCG App", desc: "Buscador y filtros avanzados, QuickZoom, caché e infinite scroll.", stack: ["React", "Vite"], tags: ["Frontend", "Performance"], link: "#" },
  { name: "Inventario PRO (mock)", desc: "HUD profesional con CSV export, FEFO, promedio ponderado y atajos.", stack: ["React", "Tailwind"], tags: ["Dashboard", "UX"], link: "#" },
];

const EDUCATION = [
  { school: "Universidad Anáhuac Veracruz (Xalapa)", degree: "Ingeniería Industrial", period: "2019 – 2025", details: "Enfoque en automatización, cadena de suministro y optimización." },
];

const LANGS = [ { name: "Español", level: 100 }, { name: "Inglés", level: 80 } ];

const AWARDS = [
  { title: "Top en UX/Performance React", org: "RocketFox", year: "2024" },
  { title: "Mención en documentación técnica (LaTeX)", org: "Anáhuac", year: "2023" },
];

// Nuevos datasets
const STACK_MATRIX = {
  Frontend: ["React", "TailwindCSS", "Vite", "Framer Motion"],
  Backend: ["Node.js", "Express", "Firebase"],
  Tooling: ["TypeScript", "Git", "LaTeX/Overleaf", "PlantUML"],
};

const SOFT_SKILLS = ["Comunicación", "Liderazgo", "Resolución de problemas", "Gestión de tiempo", "Atención al detalle"];

const CERTS = [
  { title: "React Avanzado", issuer: "Udemy", year: "2024" },
  { title: "UX Foundations", issuer: "Coursera", year: "2023" },
];

const WRITING = [
  { title: "Optimización LCP en Vite + React", outlet: "Blog personal", link: "#" },
  { title: "Design tokens con Tailwind", outlet: "Medium", link: "#" },
];

const TALKS = [
  { title: "Accesibilidad sin dolor en React", event: "Meetup Xalapa", year: "2024" },
];

const VOLUNTEER = [
  { org: "Club de Robótica", role: "Mentor Frontend", period: "2023 – Presente", summary: "Asesoría a estudiantes en UI y documentación técnica." },
];

const INTERESTS = ["Electrónica DIY", "Fotografía", "Calistenia", "Café de especialidad"];

const TESTIMONIALS = [
  { quote: "Entrega interfaces limpias y rápidas, excelente comunicación.", person: "Ana G.", role: "PM, RocketFox" },
  { quote: "Documentación impecable y procesos claros.", person: "Carlos R.", role: "Profesor, Anáhuac" },
];

// ========================= HELPERS (Tailwind puro) =========================
const Chip = ({ children }) => (
  <span className="inline-flex items-center px-2 py-1 rounded-md text-[11px] font-medium bg-black/5 text-neutral-800 ring-1 ring-black/10 dark:bg-white/10 dark:text-neutral-100 dark:ring-white/10">
    {children}
  </span>
);

const MiniDivider = () => (
  <div className="relative my-3">
    <div className="h-px w-full bg-neutral-200 dark:bg-neutral-800" />
    <span className="absolute left-1/2 -translate-x-1/2 -top-1 h-2 w-2 rounded-full" style={{ backgroundImage: 'linear-gradient(135deg, var(--accent-from), var(--accent-via), var(--accent-to))' }} />
  </div>
);

const GlowEdge = ({ children, className = "" }) => (
  <div className={`relative p-[1px] rounded-2xl ${className}`} style={{ backgroundImage: `linear-gradient(135deg, var(--accent-from), var(--accent-via), var(--accent-to))` }}>
    <div className="pointer-events-none absolute inset-0 rounded-2xl blur-[10px] opacity-20" style={{ backgroundImage: `linear-gradient(135deg, var(--accent-from), var(--accent-via), var(--accent-to))` }} />
    <div className="relative rounded-[14px] overflow-hidden bg-white/70 dark:bg-neutral-900/60 backdrop-blur-md ring-1 ring-black/10 dark:ring-white/10">
      {children}
    </div>
  </div>
);

const SectionTitle = ({ icon: Icon, title, subtitle, id }) => (
  <div className="mb-4" id={id}>
    <div className="flex items-center gap-2">
      <div className="inline-flex h-8 w-8 items-center justify-center rounded-md text-white ring-1 ring-black/10" style={{ backgroundImage: `linear-gradient(135deg, var(--accent-from), var(--accent-via), var(--accent-to))` }}>
        <Icon className="h-4 w-4" />
      </div>
      <h3 className="text-base font-bold tracking-tight text-neutral-900 dark:text-neutral-100">{title}</h3>
      {id && (
        <a href={`#${id}`} className="ml-1 inline-flex items-center gap-1 text-[11px] text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-200 print:hidden">
          <LinkIcon className="h-3 w-3" />
        </a>
      )}
    </div>
    {subtitle && <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">{subtitle}</p>}
  </div>
);

const Bullet = ({ children }) => (
  <li className="relative pl-4 leading-relaxed text-neutral-800 dark:text-neutral-200">
    <span className="absolute left-0 top-2 inline-flex"><Circle className="h-1.5 w-1.5" /></span>
    {children}
  </li>
);

const SkillBar = ({ name, level }) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between text-xs text-neutral-700 dark:text-neutral-300"><span>{name}</span><span className="tabular-nums">{level}%</span></div>
    <div className="h-2 w-full rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden">
      <div className="h-full rounded-full" style={{ width: `${level}%`, backgroundImage: 'linear-gradient(90deg, var(--accent-from), var(--accent-via), var(--accent-to))' }} />
    </div>
  </div>
);

const LangBar = ({ name, level }) => (
  <div className="space-y-1">
    <div className="flex items-center justify-between text-xs text-neutral-700 dark:text-neutral-300"><span>{name}</span><span className="tabular-nums">{level}%</span></div>
    <div className="h-1.5 w-full rounded-full bg-neutral-200 dark:bg-neutral-800 overflow-hidden"><div className="h-full rounded-full" style={{ width: `${level}%`, backgroundColor: `var(--accent-to)` }} /></div>
  </div>
);

// Patrón de cuadrícula y grano (estático) para HERO
const GridPattern = () => (
  <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.12] [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)] print:hidden" style={{ backgroundImage: "linear-gradient(to right, rgba(255,255,255,.25) 1px, transparent 1px),linear-gradient(to bottom, rgba(255,255,255,.25) 1px, transparent 1px)", backgroundSize: "28px 28px, 28px 28px", backgroundPosition: "0 0, 0 0" }} />
);
const NoiseOverlay = () => (
  <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.06] mix-blend-overlay print:hidden" style={{ backgroundImage: "radial-gradient(2px 2px at 20% 30%, rgba(255,255,255,.4) 50%, transparent 51%),radial-gradient(2px 2px at 50% 80%, rgba(255,255,255,.35) 50%, transparent 51%),radial-gradient(2px 2px at 80% 20%, rgba(255,255,255,.3) 50%, transparent 51%)", backgroundRepeat: "repeat", backgroundSize: "120px 200px, 160px 240px, 200px 260px" }} />
);
const Blob = ({ className = "", style = {} }) => (
  <div aria-hidden className={`absolute rounded-[30%] blur-3xl opacity-20 ${className} print:hidden`} style={{ backgroundImage: `linear-gradient(135deg, var(--accent-from), var(--accent-via), var(--accent-to))`, ...style }} />
);
const Wave = () => (
  <svg className="absolute bottom-[-1px] left-0 right-0 w-full h-8 text-white dark:text-neutral-900 print:hidden" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden>
    <path fill="currentColor" d="M0,32L48,26.7C96,21,192,11,288,26.7C384,43,480,85,576,101.3C672,117,768,107,864,80C960,53,1056,11,1152,10.7C1248,11,1344,53,1392,74.7L1440,96L1440,0L1392,0C1344,0,1248,0,1152,0C1056,0,960,0,864,0C768,0,672,0,576,0C480,0,384,0,288,0C192,0,96,0,48,0L0,0Z" />
  </svg>
);

// Marco de navegador emulado (usa tokens base-* de DaisyUI sólo aquí)
const BrowserWindow = ({ url = "https://rocketfox.mx/cv", children, onPrint }) => (
  <div className="rounded-2xl border border-base-300/70 bg-base-100 shadow-[0_18px_50px_-12px_rgba(0,0,0,.25)] overflow-hidden print:shadow-none print:border-0">
    <div className="relative flex items-center gap-3 h-11 px-3 bg-base-200/70 backdrop-blur supports-[backdrop-filter]:bg-base-200/60 print:hidden">
      <div className="flex gap-1.5"><span className="h-3 w-3 rounded-full bg-red-400/90 ring-1 ring-black/10" /><span className="h-3 w-3 rounded-full bg-yellow-400/90 ring-1 ring-black/10" /><span className="h-3 w-3 rounded-full bg-green-400/90 ring-1 ring-black/10" /></div>
      <div className="flex-1 flex items-center justify-center"><div className="w-full max-w-xl h-7 rounded-full bg-base-100 border border-base-300/70 px-3 text-xs flex items-center gap-2 overflow-hidden"><Globe className="h-3.5 w-3.5 opacity-70" /><span className="truncate opacity-80">{url.replace(/^https?:\/\//, "")}</span></div></div>
      <div className="hidden sm:flex items-center gap-2">
        <a href="#" onClick={(e) => { e.preventDefault(); (onPrint ? onPrint() : window.print()); }} className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold bg-neutral-900 text-white hover:opacity-90 active:scale-[.99] transition print:hidden"><Download className="h-3.5 w-3.5" /> Guardar PDF</a>
      </div>
    </div>
    <div className="p-0">{children}</div>
  </div>
);

// ========================= MAIN =========================
export default function PortfolioDemo() {
  const [compact, setCompact] = useState(false);
  const [query, setQuery] = useState("");
  const [tag, setTag] = useState("Todos");
  const [accentKey, setAccentKey] = useState(DEFAULT_ACCENT);
  const url = useMemo(() => `https://rocketfox.mx/cv`, []);

  const TAGS = useMemo(() => ["Todos", ...Array.from(new Set(PROJECTS.flatMap(p => p.tags || [])))], []);

  const filtered = useMemo(() => PROJECTS.filter(p => {
    const matchesTag = tag === "Todos" || (p.tags || []).includes(tag);
    const q = query.trim().toLowerCase();
    const matchesQuery = !q || p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q) || (p.stack.join(" ").toLowerCase().includes(q));
    return matchesTag && matchesQuery;
  }), [query, tag]);

  useEffect(() => {
    const root = document.getElementById("cv-root");
    const a = ACCENT_PRESETS[accentKey] || ACCENT_PRESETS[DEFAULT_ACCENT];
    if (root) {
      root.style.setProperty("--accent-from", a.from);
      root.style.setProperty("--accent-via", a.via);
      root.style.setProperty("--accent-to", a.to);
    }
  }, [accentKey]);

  const updated = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'short' });

  const printModule = () => {
    const node = document.getElementById('cv-print');
    if (!node) { window.print(); return; }
    const pri = window.open('', '', 'width=900,height=1200');
    if (!pri) { window.print(); return; }
    const priDoc = pri.document;
    priDoc.open();
    priDoc.write(`<!doctype html><html><head><title>CV — ${PROFILE.name}</title></head><body></body></html>`);
    priDoc.close();
    document.querySelectorAll('link[rel="stylesheet"], style').forEach((el) => { try { priDoc.head.appendChild(el.cloneNode(true)); } catch {} });
    const style = priDoc.createElement('style');
    style.textContent = `@page{size:A4;margin:14mm;} html,body{background:white!important;-webkit-print-color-adjust:exact;print-color-adjust:exact;} .avoid-break{break-inside:avoid;page-break-inside:avoid;} a[href^="http"]::after{content:" (" attr(href) ")";font-weight:400;}`;
    priDoc.head.appendChild(style);
    priDoc.body.appendChild(node.cloneNode(true));
    pri.focus(); pri.print(); setTimeout(() => { try { pri.close(); } catch {} }, 300);
  };

  const SECTIONS = [
    { id: 'skills', label: 'Habilidades' },
    { id: 'stack', label: 'Stack' },
    { id: 'exp', label: 'Experiencia' },
    { id: 'proj', label: 'Proyectos' },
    { id: 'edu', label: 'Educación' },
    { id: 'certs', label: 'Certificaciones' },
    { id: 'writing', label: 'Publicaciones' },
    { id: 'talks', label: 'Charlas' },
    { id: 'vol', label: 'Voluntariado' },
    { id: 'interests', label: 'Intereses' },
    { id: 'refs', label: 'Testimonios' },
  ];

  return (
    <div className="p-6" id="cv-root">
      {/* Controles superiores (solo pantalla) */}
      <div className="mb-4 flex flex-wrap items-center gap-3 print:hidden">
        <h4 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">Panel: CV</h4>
        <div className="ml-auto flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300 select-none">
            <span>Acento</span>
            <select value={accentKey} onChange={(e) => setAccentKey(e.target.value)} className="px-2 py-1 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white/70 dark:bg-neutral-900/60 text-sm">
              {Object.entries(ACCENT_PRESETS).map(([k, v]) => (<option key={k} value={k}>{v.label}</option>))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300 select-none">
            <span>Compacto</span>
            <span className="relative inline-flex h-5 w-9 items-center">
              <input type="checkbox" className="sr-only peer" checked={compact} onChange={(e) => setCompact(e.target.checked)} />
              <span className="absolute inset-0 rounded-full bg-neutral-300 dark:bg-neutral-700 peer-checked:bg-[var(--accent-to)] transition" />
              <span className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white dark:bg-neutral-200 shadow peer-checked:translate-x-4 transition" />
            </span>
          </label>
          <button onClick={printModule} className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold bg-neutral-900 text-white hover:opacity-90 active:scale-[.99] transition"><FileText className="h-4 w-4" /> Guardar PDF</button>
        </div>
      </div>

      <motion.div initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.45, ease: "easeOut" }}>
        <BrowserWindow url={`https://rocketfox.mx/cv`} onPrint={printModule}>
          {/* ===== Contenido imprimible aislado ===== */}
          <div id="cv-print">
            {/* ===== HERO ===== */}
            <div className="relative overflow-hidden">
              <div className="relative h-36 sm:h-44 lg:h-48" style={{ backgroundImage: `linear-gradient(120deg, var(--accent-from), var(--accent-via), var(--accent-to))` }}>
                <GridPattern />
                <NoiseOverlay />
                <Blob className="-top-16 -left-10 w-64 h-64 rotate-12" />
                <Blob className="top-10 -right-20 w-72 h-72 -rotate-6 opacity-20" />
                <Wave />
              </div>
              {/* Tarjeta flotante de perfil */}
              <div className="relative -mt-10 sm:-mt-12 px-4 md:px-6 lg:px-8">
                <GlowEdge>
                  <div className="px-4 sm:px-6 py-4">
                    <div className="flex items-start gap-4">
                      <img src={PROFILE.avatarUrl} alt={PROFILE.name} className="h-20 w-20 md:h-24 md:w-24 rounded-2xl object-cover ring-1 ring-black/10 dark:ring-white/20 shadow" />
                      <div className="min-w-0 flex-1">
                        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight leading-tight text-neutral-900 dark:text-neutral-100"><span className="bg-clip-text text-transparent" style={{ backgroundImage: `linear-gradient(135deg, var(--accent-from), var(--accent-via), var(--accent-to))` }}>{PROFILE.name}</span></h1>
                        <p className="text-sm md:text-base text-neutral-700 dark:text-neutral-300">{PROFILE.role}</p>
                        <p className={`mt-2 text-sm text-neutral-700/90 dark:text-neutral-300/90 ${compact ? "line-clamp-2" : ""}`}>{PROFILE.summary}</p>
                        <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-black/5 dark:bg-white/10 ring-1 ring-black/10 dark:ring-white/10"><Sparkles className="h-3 w-3"/> UX/Performance</span>
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-black/5 dark:bg-white/10 ring-1 ring-black/10 dark:ring-white/10"><Layers className="h-3 w-3"/> Design Systems</span>
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-black/5 dark:bg-white/10 ring-1 ring-black/10 dark:ring-white/10"><Code className="h-3 w-3"/> React/Tailwind</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </GlowEdge>
              </div>
              {/* Barra de anclas (pantalla) */}
              <div className="px-4 md:px-6 lg:px-8 print:hidden">
                <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
                  {SECTIONS.map(s => (<a key={s.id} href={`#${s.id}`} className="inline-flex items-center gap-2 px-3 py-1.5 text-xs rounded-full border border-black/10 dark:border-white/10 bg-white/70 dark:bg-neutral-900/60 hover:bg-white/90 dark:hover:bg-neutral-900/80 shadow-sm">{s.label}</a>))}
                </div>
              </div>
            </div>

            {/* ===== BODY ===== */}
            <div className="px-4 md:px-6 lg:px-8 py-6">
              <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6">
                {/* Sidebar */}
                <aside className="lg:sticky lg:top-6 space-y-4 h-fit print:h-auto">
                  <GlowEdge><div className="p-4"><SectionTitle icon={FileText} title="Contacto" id="contact" /><div className="grid grid-cols-1 gap-2 text-sm"><a href={`mailto:${PROFILE.email}`} className="flex items-center gap-2 hover:underline"><Mail className="h-4 w-4 opacity-80"/> {PROFILE.email}</a><a href={`tel:${PROFILE.phone}`} className="flex items-center gap-2 hover:underline"><Phone className="h-4 w-4 opacity-80"/> {PROFILE.phone}</a><span className="flex items-center gap-2"><MapPin className="h-4 w-4 opacity-80"/> {PROFILE.location}</span><a href={`https://${PROFILE.website}`} target="_blank" className="flex items-center gap-2 hover:underline"><Globe className="h-4 w-4 opacity-80"/> {PROFILE.website}</a><a href={`https://${PROFILE.github}`} target="_blank" className="flex items-center gap-2 hover:underline"><Github className="h-4 w-4 opacity-80"/> {PROFILE.github.replace("https://", "")}</a><a href={`https://${PROFILE.linkedin}`} target="_blank" className="flex items-center gap-2 hover:underline"><Linkedin className="h-4 w-4 opacity-80"/> {PROFILE.linkedin.replace("https://", "")}</a></div></div></GlowEdge>
                  <GlowEdge><div className="p-4"><SectionTitle icon={Star} title="Resumen" /><div className="grid grid-cols-3 gap-3">{KPIS.map((m) => (<div key={m.k} className="text-center"><div className="text-lg font-extrabold">{m.v}</div><div className="text-[11px] uppercase tracking-wide text-neutral-500 dark:text-neutral-400">{m.k}</div><div className="text-[11px] text-neutral-600 dark:text-neutral-400 mt-0.5">{m.desc}</div></div>))}</div></div></GlowEdge>
                  <GlowEdge><div className="p-4 space-y-3"><SectionTitle icon={Languages} title="Idiomas" />{LANGS.map((l) => (<LangBar key={l.name} name={l.name} level={l.level} />))}</div></GlowEdge>
                  <GlowEdge><div className="p-4"><SectionTitle icon={Award} title="Logros" /><ul className="space-y-2 text-sm">{AWARDS.map((a) => (<li key={a.title} className="flex items-center justify-between gap-3"><span className="truncate">{a.title}</span><span className="text-xs opacity-70 whitespace-nowrap">{a.org} · {a.year}</span></li>))}</ul></div></GlowEdge>
                </aside>

                {/* Main */}
                <main className="space-y-6">
                  {/* Habilidades */}
                  <section id="skills"><SectionTitle icon={Wrench} title="Habilidades" subtitle="Tecnologías, herramientas y métodos" /><div className="grid md:grid-cols-3 gap-4"><GlowEdge><div className="p-4 avoid-break"><h4 className="font-semibold mb-3">Tecnologías</h4><div className="grid grid-cols-1 gap-3">{SKILLS.map((s) => (<SkillBar key={s.name} name={s.name} level={s.level} />))}</div></div></GlowEdge><GlowEdge><div className="p-4 avoid-break"><h4 className="font-semibold mb-3">Herramientas</h4><div className="flex flex-wrap gap-2">{TOOLS.map((s) => (<Chip key={s}>{s}</Chip>))}</div></div></GlowEdge><GlowEdge><div className="p-4 avoid-break"><h4 className="font-semibold mb-3">Métodos</h4><div className="flex flex-wrap gap-2">{METHODS.map((s) => (<Chip key={s}>{s}</Chip>))}</div></div></GlowEdge></div></section>

                  {/* Stack rápido */}
                  <section id="stack"><SectionTitle icon={Layers} title="Stack rápido" /><GlowEdge><div className="p-4 grid sm:grid-cols-3 gap-4">{Object.entries(STACK_MATRIX).map(([k, arr]) => (<div key={k}><h4 className="font-semibold mb-2">{k}</h4><div className="flex flex-wrap gap-2">{arr.map(item => (<Chip key={item}>{item}</Chip>))}</div></div>))}</div></GlowEdge></section>

                  {/* Soft skills */}
                  <section><SectionTitle icon={Sparkles} title="Soft skills" /><GlowEdge><div className="p-4 flex flex-wrap gap-2">{SOFT_SKILLS.map(s => (<Chip key={s}>{s}</Chip>))}</div></GlowEdge></section>

                  {/* Experiencia */}
                  <section id="exp"><SectionTitle icon={Briefcase} title="Experiencia" /><div className="relative pl-5"><div className="absolute left-2 top-0 bottom-0 w-px bg-neutral-300 dark:bg-neutral-700" /><div className="grid gap-4">{EXPERIENCE.map((exp) => (<div key={exp.company} className="relative"><span className="absolute -left-[6px] top-2 h-3 w-3 rounded-full ring-2 ring-white dark:ring-neutral-900" style={{ backgroundImage: 'linear-gradient(135deg, var(--accent-from), var(--accent-via), var(--accent-to))' }} /><GlowEdge><div className="p-4 avoid-break"><div className="flex flex-wrap items-baseline justify-between gap-2"><div><h4 className="font-semibold leading-tight">{exp.role}</h4><p className="text-sm text-neutral-700 dark:text-neutral-300">{exp.company}</p></div><span className="text-xs text-neutral-600 dark:text-neutral-400">{exp.period}</span></div><ul className="mt-2 space-y-1 text-sm">{exp.bullets.map((b, i) => (<Bullet key={i}>{b}</Bullet>))}</ul></div></GlowEdge></div>))}</div></div></section>

                  {/* Proyectos */}
                  <section id="proj"><SectionTitle icon={FileText} title="Proyectos destacados" /><div className="flex flex-wrap items-center gap-2 mb-3 print:hidden"><div className="relative"><Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 opacity-60" /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar proyectos…" className="pl-9 pr-3 py-2 rounded-lg border border-neutral-300/70 dark:border-neutral-700 bg-white/80 dark:bg-neutral-900/60 text-sm outline-none focus:ring-2 focus:ring-[var(--accent-to)]" /></div><div className="flex flex-wrap gap-2">{TAGS.map(t => (<button key={t} onClick={() => setTag(t)} className={`px-3 py-1.5 rounded-full text-sm border transition ${tag===t?"text-white border-transparent" : "text-neutral-700 dark:text-neutral-300 border-neutral-300/70 dark:border-neutral-700"}`} style={tag===t?{ backgroundImage: 'linear-gradient(135deg, var(--accent-from), var(--accent-via), var(--accent-to))' }:undefined}>{t}</button>))}</div></div><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{filtered.map((p) => (<div key={p.name} className="relative rounded-2xl ring-1 ring-black/10 dark:ring-white/10 bg-white/70 dark:bg-neutral-900/60 overflow-hidden shadow-[0_6px_18px_rgba(0,0,0,.08)]"><div className="h-1 w-full" style={{ backgroundImage: 'linear-gradient(90deg, var(--accent-from), var(--accent-via), var(--accent-to))' }} /><div className="p-4 flex flex-col"><div className="font-semibold leading-tight">{p.name}</div><div className="text-sm text-neutral-700 dark:text-neutral-300 mt-1">{p.desc}</div><div className="mt-2 flex flex-wrap gap-2">{p.stack.map((s) => (<Chip key={s}>{s}</Chip>))}</div>{(p.tags?.length) && (<div className="mt-2 flex flex-wrap gap-2 text-xs">{p.tags.map((t) => (<span key={t} className="px-2 py-1 rounded-md bg-black/5 dark:bg-white/10">#{t}</span>))}</div>)}{p.link && (<a href={p.link} className="mt-3 text-sm font-semibold underline inline-flex items-center gap-1"><span>Ver proyecto</span></a>)}</div></div>))}</div></section>

                  {/* Educación */}
                  <section id="edu"><SectionTitle icon={GraduationCap} title="Educación" /><div className="grid gap-4">{EDUCATION.map((e) => (<GlowEdge key={e.school}><div className="p-4 avoid-break"><div className="flex items-baseline justify-between gap-2"><div><h4 className="font-semibold leading-tight">{e.school}</h4><p className="text-sm text-neutral-700 dark:text-neutral-300">{e.degree}</p></div><span className="text-xs text-neutral-600 dark:text-neutral-400">{e.period}</span></div><p className="text-sm mt-2">{e.details}</p></div></GlowEdge>))}</div></section>

                  {/* Certificaciones */}
                  <section id="certs"><SectionTitle icon={Award} title="Certificaciones" /><GlowEdge><div className="p-4 grid sm:grid-cols-2 gap-3">{CERTS.map(c => (<div key={c.title} className="flex items-center justify-between gap-3"><div><div className="font-medium leading-tight">{c.title}</div><div className="text-xs text-neutral-600 dark:text-neutral-400">{c.issuer}</div></div><span className="text-xs opacity-70 whitespace-nowrap">{c.year}</span></div>))}</div></GlowEdge></section>

                  {/* Publicaciones */}
                  <section id="writing"><SectionTitle icon={BookOpen} title="Publicaciones" /><GlowEdge><div className="p-4 grid gap-2">{WRITING.map(w => (<a key={w.title} href={w.link} className="group flex items-center justify-between gap-3"><span className="underline decoration-dotted group-hover:decoration-solid">{w.title}</span><span className="text-xs opacity-70">{w.outlet}</span></a>))}</div></GlowEdge></section>

                  {/* Charlas */}
                  <section id="talks"><SectionTitle icon={Mic} title="Charlas" /><GlowEdge><div className="p-4 grid gap-2">{TALKS.map(t => (<div key={t.title} className="flex items-center justify-between gap-3"><span>{t.title}</span><span className="text-xs opacity-70 whitespace-nowrap">{t.event} · {t.year}</span></div>))}</div></GlowEdge></section>

                  {/* Voluntariado */}
                  <section id="vol"><SectionTitle icon={Users} title="Voluntariado" /><GlowEdge><div className="p-4 grid gap-3">{VOLUNTEER.map(v => (<div key={v.org}><div className="flex items-baseline justify-between gap-2"><div className="font-medium">{v.org}</div><span className="text-xs opacity-70 whitespace-nowrap">{v.period}</span></div><div className="text-sm text-neutral-700 dark:text-neutral-300">{v.role}</div><p className="text-sm mt-1">{v.summary}</p></div>))}</div></GlowEdge></section>

                  {/* Intereses */}
                  <section id="interests"><SectionTitle icon={Heart} title="Intereses" /><GlowEdge><div className="p-4 flex flex-wrap gap-2">{INTERESTS.map(i => (<Chip key={i}>{i}</Chip>))}</div></GlowEdge></section>

                  {/* Testimonios */}
                  <section id="refs"><SectionTitle icon={Quote} title="Testimonios" /><GlowEdge><div className="p-4 grid md:grid-cols-2 gap-4">{TESTIMONIALS.map(t => (<div key={t.person} className="relative border border-neutral-200 dark:border-neutral-800 rounded-xl p-3 bg-white/60 dark:bg-neutral-900/50"><p className="text-sm italic">“{t.quote}”</p><MiniDivider /><div className="text-xs text-neutral-600 dark:text-neutral-400">{t.person} — {t.role}</div></div>))}</div></GlowEdge></section>

                  {/* Meta */}
                  <div className="text-xs text-neutral-500 dark:text-neutral-400 flex items-center justify-between"><span>CV — {PROFILE.name}</span><span>Actualizado: {updated}</span></div>
                </main>
              </div>
            </div>
          </div>
        </BrowserWindow>
      </motion.div>

      {/* Print helpers: aísla SOLO #cv-print y formatea A4 + URLs visibles */}
      <style>{`
        @page { size: A4; margin: 14mm; }
        @media print {
          html, body { background: white !important; margin: 0 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          body * { display: none !important; }
          #cv-print, #cv-print * { display: revert !important; visibility: visible !important; }
          #cv-print { position: static !important; inset: auto !important; margin: 0 !important; padding: 0 !important; }
          .avoid-break { break-inside: avoid; page-break-inside: avoid; }
          a[href^="http"]::after { content: " (" attr(href) ")"; font-weight: 400; }
        }
      `}</style>
    </div>
  );
}
