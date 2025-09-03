import React, { useMemo, useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  Users,
  Salad,
  Stethoscope,
  Boxes,
  ExternalLink,
  Github,
  FileText,
  Filter,
} from "lucide-react";
// Nutri demo will be loaded on demand to avoid build-time errors when optional deps (recharts) are missing.

/* ======================= DATA ======================= */
const PROJECTS = [
  {
    key: "social",
    title: "Red social",
    subtitle: "Foro / comunidad universitaria",
    desc:
      "Feed en tiempo real, perfiles, reacciones y moderación. Optimizada para Core Web Vitals y accesibilidad.",
    icon: Users,
    status: "Producción",
    category: "Comunidad",
    tags: ["React", "Tailwind", "Vite", "Firebase"],
    metrics: [
      { k: "LCP", v: "≤1.5s" },
      { k: "A11y", v: "AA+" },
    ],
    links: { demo: "#social-demo", case: "#social-case", repo: "#social-repo" },
    banner: "from-primary/15 via-primary/10 to-primary/5",
  },
  {
    key: "nutrition",
    title: "App Nutrición",
    subtitle: "Paciente y área profesional",
    desc:
      "Registro de comidas, metas, plan semanal y panel para profesionales con métricas y seguimiento.",
    icon: Salad,
    status: "Beta",
    category: "Salud",
    tags: ["React", "Tailwind", "Framer Motion", "PWA"],
    metrics: [
      { k: "DAU", v: "—" },
      { k: "Offline", v: "PWA" },
    ],
    links: { demo: "#nutrition-demo", case: "#nutrition-case", repo: "#nutrition-repo" },
    banner: "from-secondary/15 via-secondary/10 to-secondary/5",
  },
  {
    key: "med",
    title: "Médico-Paciente",
    subtitle: "Teleconsulta y expedientes",
    desc:
      "Agenda, historial clínico, notas SOAP y video. Roles y permisos, auditoría y exportes.",
    icon: Stethoscope,
    status: "En desarrollo",
    category: "Salud",
    tags: ["React", "Tailwind", "Auth", "RBAC"],
    metrics: [
      { k: "Seguridad", v: "RBAC" },
      { k: "Export", v: "PDF/CSV" },
    ],
    links: { demo: "#medico-demo", case: "#medico-case", repo: "#medico-repo" },
    banner: "from-accent/15 via-accent/10 to-accent/5",
  },
  {
    key: "inventory",
    title: "Gestión de inventarios",
    subtitle: "Operaciones y almacén",
    desc:
      "Altas/bajas, lotes, códigos QR y tablero de existencias. Importación CSV y alertas.",
    icon: Boxes,
    status: "Producción",
    category: "Operaciones",
    tags: ["React", "Tailwind", "PWA", "Realtime"],
    metrics: [
      { k: "Stockout", v: "↓" },
      { k: "Sync", v: "Tiempo real" },
    ],
    links: { demo: "#inventario-demo", case: "#inventario-case", repo: "#inventario-repo" },
    banner: "from-info/15 via-info/10 to-info/5",
  },
];

/* ======================= UTILS ======================= */
const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
const item = { hidden: { y: 10, opacity: 0 }, show: { y: 0, opacity: 1, transition: { duration: 0.45, ease: "easeOut" } } };

function StatusBadge({ status }: { status: string }) {
  const map = { Producción: "badge-success", Beta: "badge-warning", "En desarrollo": "badge-info" };
  const cls = (map as any)[status] || "badge-ghost";
  return <span className={`badge ${cls} badge-sm shrink-0`}>{status}</span>;
}

function MetricCell({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex flex-col justify-center gap-1 p-3">
      <div className="text-xs rf-subtle">{k}</div>
      <div className="text-base font-semibold tracking-tight">{v}</div>
    </div>
  );
}

function useDebouncedValue<T>(value: T, delay = 400) {
  const [debounced, setDebounced] = useState<T>(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

function ProjectCard({ p, reducedMotion, onKeyOpen, onDemoClick, highlighted }: any) {
  return (
    <motion.article
      layout
      whileHover={reducedMotion ? undefined : { y: -3 }}
      className="group relative outline-none"
      tabIndex={0}
      role="article"
      aria-labelledby={`title-${p.key}`}
      onKeyDown={(e) => onKeyOpen(e, p.links.demo)}
      id={`project-${p.key}`}
    >
      {/* Gradient border wrapper */}
      <div
        className={`relative rounded-2xl p-[1px] bg-gradient-to-br from-base-content/10 via-transparent to-base-content/10 dark:from-white/10 dark:to-white/10 ${
          highlighted ? "ring-2 ring-secondary/50" : ""
        }`}
      >
        {/* Tarjeta real */}
        <div className="relative overflow-hidden rounded-2xl border border-base-300/70 dark:border-white/10 bg-base-200/60 shadow-lg backdrop-blur transition-shadow group-hover:shadow-xl focus-within:ring-2 focus-within:ring-primary/40">
          {/* Top accent line (ahora dentro y clippeada) */}
          <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-primary/40 via-secondary/40 to-accent/40" />

          <div className="p-6 space-y-5">
            {/* Header */}
            <div className="flex min-w-0 items-start justify-between gap-3">
              <div className="inline-flex min-w-0 items-center gap-3">
                {/* Icon with gradient ring */}
                <span className="relative inline-grid h-10 w-10 shrink-0 place-items-center rounded-xl">
                  <span
                    className="absolute -inset-[1px] rounded-xl bg-gradient-to-br from-primary/40 to-accent/40 opacity-60"
                    aria-hidden
                  />
                  <span className="relative inline-grid h-full w-full place-items-center rounded-xl bg-base-100 ring-1 ring-base-300/70 dark:ring-white/10">
                    <p.icon className="h-5 w-5 opacity-80" />
                  </span>
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] uppercase tracking-wider rf-subtle">{p.category}</p>
                  <h3 id={`title-${p.key}`} className="text-base font-semibold leading-tight break-words">
                    {p.title}
                  </h3>
                  <p className="text-xs rf-subtle break-words">{p.subtitle}</p>
                </div>
              </div>
              <StatusBadge status={p.status} />
            </div>

            {/* Showcase window */}
            <motion.div
              initial={false}
              whileHover={reducedMotion ? undefined : { scale: 1.01 }}
              className="relative overflow-hidden rounded-xl border border-base-300/70 dark:border-white/10 bg-base-100/60"
            >
              <div
                className="flex items-center gap-1.5 border-b border-base-300/60 dark:border-white/10 bg-base-200/60 px-3 py-2"
                aria-hidden
              >
                <span className="h-2.5 w-2.5 rounded-full bg-error/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-warning/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-success/70" />
                <span className="ml-auto text-[10px] rf-subtle">/projects/{p.key}</span>
              </div>
              <div className={`h-36 w-full bg-gradient-to-r ${p.banner}`} />
              {/* subtle noise */}
              <svg className="pointer-events-none absolute inset-0 opacity-[0.06]" xmlns="http://www.w3.org/2000/svg">
                <filter id="n">
                  <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" stitchTiles="stitch" />
                </filter>
                <rect width="100%" height="100%" filter="url(#n)" />
              </svg>
            </motion.div>

            {/* Description */}
            <p className="text-sm leading-relaxed rf-muted break-words">{p.desc}</p>

            {/* Tags */}
            <div className="flex flex-wrap gap-2">
              {p.tags.map((t: string) => (
                <span
                  key={t}
                  className="inline-flex items-center gap-1 rounded-full border border-base-300/70 dark:border-white/10 bg-base-100/60 px-2.5 py-1 text-xs rf-muted"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-primary/70" aria-hidden />
                  {t}
                </span>
              ))}
            </div>

            {/* Metrics */}
            <div className="rounded-xl border border-base-300/70 dark:border-white/10 bg-base-100/40">
              <div className="grid grid-cols-2 divide-x divide-base-300/60 dark:divide-white/10">
                {p.metrics.map((m: any) => (
                  <MetricCell key={m.k} k={m.k} v={m.v} />
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              { ["nutrition","inventory","social"].includes(p.key) ? (
                <button onClick={() => onDemoClick ? onDemoClick(p) : null} className="btn btn-primary btn-sm gap-2" aria-label={`Demo de ${p.title}`}>
                  <ExternalLink className="h-4 w-4" /> Demo
                </button>
              ) : (
                <a href={p.links.demo} className="btn btn-primary btn-sm gap-2" aria-label={`Demo de ${p.title}`}>
                  <ExternalLink className="h-4 w-4" /> Demo
                </a>
              ) }
              <a href={p.links.case} className="btn btn-ghost btn-sm gap-2" aria-label={`Case study de ${p.title}`}>
                <FileText className="h-4 w-4" /> Case study
              </a>
              <a href={p.links.repo} className="btn btn-ghost btn-sm gap-2" aria-label={`Repositorio de ${p.title}`}>
                <Github className="h-4 w-4" /> Repo
              </a>
            </div>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

class DemoErrorBoundary extends React.Component<Record<string, unknown>, { hasError: boolean; error: any }> {
  constructor(props: Record<string, unknown>) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(err: any) { return { hasError: true, error: err }; }
  componentDidCatch(err: any) { console.error('Demo render error', err); }
  render() {
    if (this.state.hasError) return <div className="p-6 text-center text-error">Error al renderizar el demo.</div>;
    return (this.props as any).children;
  }
}


/* ======================= PAGE ======================= */
export default function Projects() {
  const reducedMotion = useReducedMotion();
  const [demoMode, setDemoMode] = useState<string | null>(null);
  const [DemoComponent, setDemoComponent] = useState<React.ComponentType<any> | null>(null);
  const [demoError, setDemoError] = useState<string | null>(null);
  const [demoLoading, setDemoLoading] = useState<boolean>(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todas");
  const [sort, setSort] = useState("relevance");
  const [layout, setLayout] = useState("grid");
  const [activeTags, setActiveTags] = useState<Set<string>>(new Set());
  const [highlight, setHighlight] = useState<string | null>(null);

  const debouncedQuery = useDebouncedValue(query, 350);

  const allTags = useMemo(() => Array.from(new Set(PROJECTS.flatMap(p => p.tags))).sort(), []);
  const categories = useMemo(() => ["Todas", ...Array.from(new Set(PROJECTS.map(p => p.category)))], []);

  useEffect(() => {
    try {
      const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : "");
      const q = params.get('q');
      const c = params.get('cat');
      const s = params.get('sort');
      const l = params.get('layout');
      const t = params.get('tags');
      const proj = params.get('project');
      if (q) setQuery(q);
      if (c) setCategory(c);
      if (s) setSort(s);
      if (l) setLayout(l);
      if (t) setActiveTags(new Set(t.split(',').filter(Boolean)));
      if (proj) setHighlight(proj);
    } catch {}
    try {
      const raw = typeof window !== 'undefined' ? window.localStorage.getItem('rf_projects_ui') : null;
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved.layout) setLayout(saved.layout);
      }
    } catch {}
  }, []);

  const loadNutritionDemo = useCallback(async () => {
    setDemoError(null);
    setDemoLoading(true);
    try {
      // dynamic import executed only on user action — if it fails (missing deps), we catch and show instructions
      // @ts-ignore: optional runtime module, may not have types in this repo
      const mod = await import("./NutriPanelPro.jsx");
      const Comp = mod.default || mod;
      // store the component constructor and switch mode
      setDemoComponent(() => (typeof Comp === "function" ? Comp : null));
      setDemoMode('nutrition');
    } catch (err: any) {
      console.error("Failed loading NutriPanelPro demo:", err);
      setDemoError("Falta la dependencia 'recharts'. Instala con: npm install recharts --save");
    } finally {
      setDemoLoading(false);
    }
  }, []);

  const loadInventoryDemo = useCallback(async () => {
    setDemoError(null);
    setDemoLoading(true);
    try {
      // @ts-ignore: runtime-only module
      const mod = await import("./InventoryManagerPro.jsx");
      const Comp = mod.default || mod;
      setDemoComponent(() => (typeof Comp === "function" ? Comp : null));
      setDemoMode('inventory');
    } catch (err: any) {
      console.error("Failed loading InventoryManagerPro demo:", err);
      setDemoError("No se pudo cargar el demo de inventarios.");
    } finally {
      setDemoLoading(false);
    }
  }, []);

  const loadSocialDemo = useCallback(async () => {
    setDemoError(null);
    setDemoLoading(true);
    try {
      // @ts-ignore: runtime-only module
  const mod = await import("./redsocial/demosocial");
      const Comp = (mod as any).SocialDemo || (mod as any).default;
      setDemoComponent(() => (typeof Comp === "function" ? Comp : null));
      setDemoMode('social');
    } catch (err: any) {
      console.error("Failed loading Social demo:", err);
      setDemoError("No se pudo cargar el demo de red social.");
    } finally {
      setDemoLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      const params = new URLSearchParams();
      if (debouncedQuery) params.set('q', debouncedQuery);
      if (category && category !== 'Todas') params.set('cat', category);
      if (sort !== 'relevance') params.set('sort', sort);
      if (layout !== 'grid') params.set('layout', layout);
      if (activeTags.size) params.set('tags', Array.from(activeTags).join(','));
      const q = params.toString();
      const url = q ? `?${q}` : window.location.pathname;
      window.history.replaceState({}, '', url);
      window.localStorage.setItem('rf_projects_ui', JSON.stringify({ layout }));
    } catch {}
  }, [debouncedQuery, category, sort, layout, activeTags]);

  useEffect(() => {
    if (!highlight) return;
    const id = setTimeout(() => setHighlight(null), 2000);
    return () => clearTimeout(id);
  }, [highlight]);

  const toggleTag = (tag: string) => {
    setActiveTags((prev) => {
      const next = new Set(prev);
      next.has(tag) ? next.delete(tag) : next.add(tag);
      return next;
    });
  };

  const filtered = useMemo(() => {
    let list = PROJECTS
      .filter((p) => (category === "Todas" ? true : p.category === category))
      .filter((p) => (p.title + p.subtitle + p.desc + p.tags.join(" ")).toLowerCase().includes(debouncedQuery.toLowerCase()));

    if (activeTags.size) {
      list = list.filter((p) => p.tags.some((t) => activeTags.has(t)));
    }

    if (sort === "status") {
      const order: Record<string, number> = { Producción: 0, Beta: 1, "En desarrollo": 2 };
      list = [...list].sort((a, b) => (order[a.status as string] ?? 9) - (order[b.status as string] ?? 9));
    }
    if (sort === "az") list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    return list;
  }, [category, debouncedQuery, sort, activeTags]);

  const onKeyOpen = useCallback((e: any, url?: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (url) window.location.assign(url);
    }
  }, []);

  const copyFilterLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {}
  };

  return (
    <section id="projects" className="relative py-16">
      <div className="mx-auto max-w-7xl px-6">
        {/* heading */}
        <div className="mb-6 flex flex-col gap-4 md:mb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-3xl md:text-4xl font-black tracking-tight">Proyectos destacados</h2>
            <p className="mt-2 text-sm rf-subtle">Selección con foco en rendimiento, accesibilidad y escala.</p>
          </div>

          {/* toolbar */}
          <div className="flex flex-wrap items-center gap-2 md:gap-3">
            <div className="join">
              <span className="btn join-item btn-ghost btn-sm gap-2"><Filter className="h-4 w-4" /> Filtros</span>
              <select className="select join-item select-sm" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filtrar por categoría">
                {categories.map((c) => (<option key={c} value={c}>{c}</option>))}
              </select>
              <select className="select join-item select-sm" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Ordenar">
                <option value="relevance">Relevancia</option>
                <option value="status">Estado</option>
                <option value="az">A → Z</option>
              </select>
            </div>

            <label className="input input-sm input-bordered hidden sm:flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-4 w-4 opacity-70" aria-hidden>
                <path fill="currentColor" d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zM9.5 14C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
              </svg>
              <input type="text" className="grow" placeholder="Buscar..." value={query} onChange={(e) => setQuery(e.target.value)} />
            </label>

            <div className="join">
              <button className="btn btn-xs join-item" onClick={() => setLayout("grid")} aria-pressed={layout === "grid"} data-active={layout === "grid"}>Grid</button>
              <button className="btn btn-xs join-item" onClick={() => setLayout("masonry")} aria-pressed={layout === "masonry"} data-active={layout === "masonry"}>Masonry</button>
            </div>

            <button className="btn btn-ghost btn-xs" onClick={copyFilterLink} title="Copiar enlace de filtros">Compartir</button>
          </div>
        </div>

        {/* chips de tags */}
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {allTags.map((t) => (
            <button
              key={t}
              className={`badge badge-outline cursor-pointer select-none ${activeTags.has(t) ? "badge-primary" : ""}`}
              onClick={() => toggleTag(t)}
            >
              {t}
            </button>
          ))}
          {activeTags.size > 0 && (
            <button className="btn btn-ghost btn-xs" onClick={() => setActiveTags(new Set())}>Limpiar</button>
          )}
        </div>

        <div className="mb-4 text-xs rf-subtle" aria-live="polite">
          {filtered.length} resultado{filtered.length !== 1 ? "s" : ""}
        </div>

        {/* LAYOUT */}
        {demoMode === 'nutrition' ? (
          <div className="mb-8">
            <div className="mb-4 flex items-center gap-2">
              <button className="btn btn-ghost btn-sm" onClick={() => { setDemoMode(null); setDemoComponent(null); setDemoError(null); }}>← Volver</button>
              <h3 className="text-lg font-semibold">Demo: App Nutrición</h3>
            </div>
            <div className="rounded-lg border border-base-300 bg-base-100 p-4">
              {demoLoading ? (
                <div className="p-8 text-center">Cargando demo…</div>
              ) : demoError ? (
                <div className="p-6 text-sm text-center text-error">{demoError}</div>
              ) : DemoComponent ? (
                <div className="rounded-lg overflow-hidden">
                  <DemoErrorBoundary>
                    <DemoComponent />
                  </DemoErrorBoundary>
                </div>
              ) : (
                <div className="p-6 text-center rf-subtle">Presiona Demo para cargar la aplicación de nutrición.</div>
              )}
            </div>
          </div>
  ) : demoMode === 'inventory' ? (
          <div className="mb-8">
            <div className="mb-4 flex items-center gap-2">
              <button className="btn btn-ghost btn-sm" onClick={() => { setDemoMode(null); setDemoComponent(null); setDemoError(null); }}>← Volver</button>
              <h3 className="text-lg font-semibold">Demo: Gestión de Inventarios</h3>
            </div>
            <div className="rounded-lg border border-base-300 bg-base-100 p-4">
              {demoLoading ? (
                <div className="p-8 text-center">Cargando demo…</div>
              ) : demoError ? (
                <div className="p-6 text-sm text-center text-error">{demoError}</div>
              ) : DemoComponent ? (
                <div className="rounded-lg overflow-hidden">
                  <DemoErrorBoundary>
                    <DemoComponent />
                  </DemoErrorBoundary>
                </div>
              ) : (
                <div className="p-6 text-center rf-subtle">Presiona Demo para cargar la aplicación de inventarios.</div>
              )}
            </div>
          </div>
        ) : demoMode === 'social' ? (
          <div className="mb-8">
            <div className="mb-4 flex items-center gap-2">
              <button className="btn btn-ghost btn-sm" onClick={() => { setDemoMode(null); setDemoComponent(null); setDemoError(null); }}>← Volver</button>
              <h3 className="text-lg font-semibold">Demo: Red Social</h3>
            </div>
            <div className="rounded-lg border border-base-300 bg-base-100 p-0">
              {demoLoading ? (
                <div className="p-8 text-center">Cargando demo…</div>
              ) : demoError ? (
                <div className="p-6 text-sm text-center text-error">{demoError}</div>
              ) : DemoComponent ? (
                <div className="rounded-lg overflow-hidden">
                  <DemoErrorBoundary>
                    <DemoComponent />
                  </DemoErrorBoundary>
                </div>
              ) : (
                <div className="p-6 text-center rf-subtle">Presiona Demo para cargar la aplicación de red social.</div>
              )}
            </div>
          </div>
  ) : layout === "grid" ? (
          <motion.div variants={container} initial="hidden" animate="show" role="list" className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence>
              {filtered.map((p) => (
  <ProjectCard key={p.key} p={p} reducedMotion={reducedMotion} onKeyOpen={onKeyOpen} onDemoClick={(proj: any) => { if (proj.key === 'nutrition') loadNutritionDemo(); if (proj.key === 'inventory') loadInventoryDemo(); if (proj.key === 'social') loadSocialDemo(); }} highlighted={highlight === p.key} />
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div variants={container} initial="hidden" animate="show" role="list" className="columns-1 sm:columns-2 lg:columns-3 gap-8 [column-fill:_balance]">
            <AnimatePresence>
              {filtered.map((p) => (
                <div key={p.key} className="mb-8 break-inside-avoid">
  <ProjectCard p={p} reducedMotion={reducedMotion} onKeyOpen={onKeyOpen} onDemoClick={(proj: any) => { if (proj.key === 'nutrition') loadNutritionDemo(); if (proj.key === 'inventory') loadInventoryDemo(); if (proj.key === 'social') loadSocialDemo(); }} highlighted={highlight === p.key} />
                </div>
              ))}
            </AnimatePresence>
          </motion.div>
  )}
      </div>
    </section>
  );
}
