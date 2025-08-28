import React, { useRef, useEffect, useMemo, useState } from "react";
import PromoAnahuac from "./PromoAnahuac";
import { motion, useReducedMotion, useMotionValue, AnimatePresence } from "framer-motion";
import {
  Rocket,
  Gauge,
  Accessibility,
  Github,
  Linkedin,
  Mail,
  ShieldCheck,
  LayoutGrid,
} from "lucide-react";

/* ===== Animations ===== */
const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};
const item = {
  hidden: { y: 12, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { duration: 0.5, ease: "easeOut" } },
};

/* ===== Pills ===== */
function TechPill({ icon: Icon, label }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-xl
                    border border-base-300/70 dark:border-white/10
                    bg-base-100/90 dark:bg-base-100/40
                    px-3 py-2 text-sm shadow-inner backdrop-blur">
      <Icon className="h-4 w-4" aria-hidden="true" />
      <span className="text-base-content/85 dark:text-neutral-content/80">{label}</span>
    </div>
  );
}

/* ===== Fondo reactivo ===== */
function GlowCursorLayer() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const fine = window.matchMedia?.("(pointer: fine)")?.matches;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (!fine || reduced) return;
    const move = (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--x", `${e.clientX - r.left}px`);
      el.style.setProperty("--y", `${e.clientY - r.top}px`);
    };
    el.addEventListener("pointermove", move);
    return () => el.removeEventListener("pointermove", move);
  }, []);
  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 -z-10 [--x:50%] [--y:40%]">
      <div className="pointer-events-none absolute inset-0 opacity-30 dark:opacity-60
                      [mask-image:radial-gradient(300px_300px_at_var(--x)_var(--y),#000_0%,transparent_60%)]">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,.06)_1px,transparent_1px)]
                        dark:bg-[linear-gradient(to_right,rgba(255,255,255,.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,.06)_1px,transparent_1px)]
                        bg-[size:28px_28px]" />
        <div className="absolute -top-32 -left-24 h-[38rem] w-[38rem] rounded-full blur-3xl opacity-30
                        bg-gradient-to-tr from-primary/40 via-secondary/30 to-accent/30" />
        <div className="absolute -bottom-24 -right-24 h-[30rem] w-[30rem] rounded-full blur-3xl opacity-25
                        bg-gradient-to-br from-secondary/40 via-primary/30 to-info/30" />
      </div>
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-[120px]" />
    </div>
  );
}

/* ===== Ventana estilo navegador (para el bloque de código) ===== */
function BrowserWindow({ children, path = "/src/components/HeroRocketFox.jsx", className = "" }) {
  return (
    <div className={`card glass overflow-hidden border border-base-300/70 dark:border-white/10 shadow-2xl ${className}`}>
      <div className="flex items-center justify-between rounded-t-2xl border-b border-base-300/60 dark:border-white/10 bg-base-200/70 px-4 py-3">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-3 w-3 rounded-full bg-error/80" />
          <span className="h-3 w-3 rounded-full bg-warning/80" />
          <span className="h-3 w-3 rounded-full bg-success/80" />
        </div>
        <div className="text-xs text-base-content/70 dark:text-neutral-content/70 truncate max-w-[60%]">{path}</div>
      </div>
      {children}
    </div>
  );
}

/* === Mini helpers estéticos ============================================ */
function Sparkline({ data = [], stroke = 2, className = "text-primary" }) {
  const w = 100, h = 36;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const r = Math.max(1, max - min);
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / r) * (h - 2) - 1;
    return [x, y];
  });
  const d = pts.map(([x, y], i) => (i ? `L ${x},${y}` : `M ${x},${y}`)).join(" ");
  const [lx, ly] = pts[pts.length - 1] ?? [0, h];

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-9" preserveAspectRatio="none" aria-hidden>
      <path d={`M0 ${h - 1}H${w}`} className="stroke-base-300/70 dark:stroke-white/10" strokeWidth="1" />
      <path d={d} className={`${className} stroke-current`} fill="none" strokeWidth={stroke} strokeLinecap="round" />
      <g className={`${className} fill-current`}>
        <circle cx={lx} cy={ly} r="2.5" opacity="0.95" />
        <circle cx={lx} cy={ly} r="7" opacity="0.18" />
      </g>
    </svg>
  );
}

function Donut({ value = 99.9, size = 88, stroke = 8, bar = "text-success" }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value));
  const off = c * (1 - v / 100);
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`Uptime ${value}%`}>
        <circle cx={size/2} cy={size/2} r={r} className="stroke-base-300/70 dark:stroke-white/10" strokeWidth={stroke} fill="none"/>
        <motion.circle
          cx={size/2} cy={size/2} r={r}
          className={`${bar} stroke-current`}
          strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: off }}
          transition={{ type: "spring", stiffness: 120, damping: 20 }}
          transform={`rotate(-90 ${size/2} ${size/2})`}
        />
      </svg>
      <div className="absolute text-center">
        <div className="text-[10px] rf-subtle">Uptime</div>
        <div className="text-sm font-semibold">{value}%</div>
      </div>
    </div>
  );
}

/** Tarjeta con tilt 3D suave */
function ParallaxCard({ children, maxTilt = 10, className = "" }) {
  const ref = useRef(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const t = { type: "spring", stiffness: 140, damping: 18 };

  const onMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const tiltX = (py - 0.5) * -2 * maxTilt;
    const tiltY = (px - 0.5) * 2 * maxTilt;
    rx.set(tiltX);
    ry.set(tiltY);
  };
  const onLeave = () => { rx.set(0); ry.set(0); };

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
      transition={t}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function ShimmerLine() {
  return (
    <motion.div
      className="absolute inset-x-0 top-0 h-0.5"
      style={{ backgroundImage: "linear-gradient(90deg, rgba(0,0,0,0), var(--tw-gradient-stops), rgba(0,0,0,0))" }}
      initial={{ backgroundPosition: "0% 50%" }}
      animate={{ backgroundPosition: ["0% 50%", "100% 50%"] }}
      transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
    >
      <div className="h-full w-full bg-gradient-to-r from-primary/50 via-secondary/50 to-accent/50" />
    </motion.div>
  );
}

/* === Panel animado (AppWindow) ========================================== */
function AppWindow() {
  const dau = useMemo(() => [32, 36, 34, 38, 42, 41, 45, 47, 44, 49, 53, 58], []);
  const ret = useMemo(() => [24, 25, 26, 27, 26, 28, 29, 30, 31, 32, 33, 35], []);
  const [uptime, setUptime] = useState(99.9);
  const [segment, setSegment] = useState("Todos");
  const [menuOpen, setMenuOpen] = useState(false);
  const [scan, setScan] = useState(false);

  useEffect(() => {
    let step = 0;
    const id = setInterval(() => {
      step = (step + 1) % 4;
      if (step === 0) { setSegment("Todos"); setMenuOpen(false); setScan(false); setUptime(99.9); }
      if (step === 1) setSegment("Recurrentes");
      if (step === 2) setUptime(100);
      if (step === 3) { setMenuOpen(true); setScan(true); }
    }, 2300);
    return () => clearInterval(id);
  }, []);

  const movingBg = {
    backgroundImage:
      "radial-gradient(24rem 16rem at 20% -20%, rgba(59,130,246,.18), transparent), radial-gradient(24rem 16rem at 120% 120%, rgba(236,72,153,.14), transparent)",
    backgroundSize: "200% 200%",
  };

  return (
    <ParallaxCard className="relative [perspective:900px] pointer-events-auto z-40">
      <div className="relative rounded-2xl p-[1px] bg-gradient-to-br from-base-content/10 via-transparent to-base-content/10 dark:from-white/10 dark:to-white/10">
        <div className="relative overflow-hidden rounded-2xl rf-window p-4">
          <ShimmerLine />

          {/* fondo decorativo (no bloquea interacciones) */}
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
            <motion.div
              className="absolute inset-0 rf-gridmask bg-[linear-gradient(to_right,rgba(0,0,0,.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,.06)_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,rgba(255,255,255,.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,.06)_1px,transparent_1px)]"
              style={movingBg}
              animate={{ backgroundPosition: ["0% 50%", "100% 50%"] }}
              transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
            />
            <div className="absolute -top-24 -right-16 h-48 w-48 rounded-full blur-3xl opacity-25 bg-gradient-to-tr from-primary/40 via-secondary/30 to-accent/30" />
            <div className="absolute -bottom-24 -left-16 h-52 w-52 rounded-full blur-3xl opacity-20 bg-gradient-to-br from-secondary/40 via-primary/30 to-info/30" />
          </div>

          {/* header */}
          <div className="relative mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="inline-grid h-8 w-8 place-items-center rounded-xl bg-base-100 ring-1 ring-base-300/70 dark:ring-white/10">
                <LayoutGrid className="h-4 w-4 opacity-80" aria-hidden="true" />
              </span>
              <div>
                <div className="text-[11px] rf-subtle">App Web</div>
                <div className="text-sm font-semibold">Panel</div>
              </div>
            </div>
            <div className="inline-flex items-center gap-2">
              <span className={`badge ${uptime >= 100 ? "badge-success" : "badge-info"} badge-xs`} aria-hidden />
              <span className="text-[11px] rf-subtle">{uptime >= 100 ? "Live+" : "Live"}</span>
            </div>
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-3 gap-3">
            <motion.div whileHover={{ y: -2 }} className="rounded-xl border border-base-300/70 dark:border-white/10 bg-base-100/90 p-3 shadow-sm">
              <div className="text-[10px] rf-subtle">DAU</div>
              <motion.div
                key={uptime}
                initial={{ scale: 0.98, opacity: 0.8 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 180, damping: 16 }}
                className="mt-1 text-lg font-bold"
              >
                5.8k
              </motion.div>
              <div className="mt-1"><Sparkline data={dau} className="text-primary" /></div>
              <div className="mt-1 text-[11px]">
                <span className="font-medium text-success">▲ 3.2%</span>{" "}
                <span className="rf-subtle">vs día anterior</span>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -2 }} className="rounded-xl border border-base-300/70 dark:border-white/10 bg-base-100/90 p-3 shadow-sm">
              <div className="text-[10px] rf-subtle">Retención 7d</div>
              <div className="mt-1 text-lg font-bold">35%</div>
              <div className="mt-1"><Sparkline data={ret} className="text-secondary" /></div>
              <div className="mt-1 text-[11px]">
                <span className="font-medium text-success">▲ 1.8%</span>{" "}
                <span className="rf-subtle">tendencia</span>
              </div>
            </motion.div>

            <motion.div whileHover={{ y: -2 }} className="grid place-items-center rounded-xl border border-base-300/70 dark:border-white/10 bg-base-100/90 p-3 shadow-sm">
              <Donut value={uptime} />
            </motion.div>
          </div>

          {/* Controles / Segmentos */}
          <div className="mt-3 flex items-center justify-between gap-2">
            <div className="join">
              {["Todos", "Nuevos", "Recurrentes"].map((s) => (
                <button
                  key={s}
                  onClick={() => setSegment(s)}
                  className={`btn btn-xs join-item ${segment === s ? "btn-primary" : "btn-ghost"}`}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="relative">
              <button onClick={() => setMenuOpen((v) => !v)} className="btn btn-ghost btn-xs" aria-expanded={menuOpen}>
                Opciones
              </button>
              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    className="absolute right-0 z-20 mt-2 w-36 overflow-hidden rounded-xl border border-base-300/70 dark:border-white/10 bg-base-100/95 shadow-xl"
                  >
                    <ul className="menu menu-compact text-sm">
                      <li><button onClick={() => setScan(true)}>Resaltar actividad</button></li>
                      <li><button onClick={() => setUptime(99.8)}>Simular alerta</button></li>
                      <li><button onClick={() => setUptime(100)}>Optimizar</button></li>
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Gráfica principal con scan */}
          <div className="relative mt-3 overflow-hidden rounded-xl border border-base-300/70 dark:border-white/10 bg-base-100/90 p-3">
            <div className="mb-2 flex items-center justify-between">
              <div className="text-xs font-medium">Actividad</div>
              <div className={`badge badge-xs ${segment === "Recurrentes" ? "badge-primary" : "badge-ghost"}`}>
                {segment}
              </div>
            </div>

            <div role="img" aria-label="Tendencia de actividad" className="relative h-20">
              <div className="flex h-full items-end gap-1.5">
                {Array.from({ length: 32 }).map((_, i) => {
                  const base = 22 + Math.abs(Math.sin(i * 0.42)) * 70;
                  const boost = segment === "Recurrentes" ? 10 : segment === "Nuevos" ? 4 : 0;
                  const h = Math.min(100, base + boost);
                  return (
                    <motion.div
                      key={i}
                      initial={{ height: `${h - 10}%` }}
                      animate={{ height: `${h}%` }}
                      transition={{ duration: 0.6, delay: i * 0.01, ease: "easeOut" }}
                      className="w-1.5 rounded-t bg-gradient-to-t from-primary/25 via-secondary/45 to-accent/70"
                      aria-hidden="true"
                    />
                  );
                })}
              </div>

              <AnimatePresence>
                {scan && (
                  <motion.div
                    key="scan"
                    initial={{ x: "-20%" }}
                    animate={{ x: ["-20%", "120%"] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 2.2, ease: "easeInOut", repeat: 1 }}
                    className="pointer-events-none absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-base-content/10 to-transparent dark:via-white/10 mix-blend-soft-light"
                    onAnimationComplete={() => setScan(false)}
                  />
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Badges técnicas */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {["PWA", "Realtime", "RBAC", "A11y AA+"].map((t) => (
              <span key={t} className="inline-flex items-center gap-2 rounded-full border border-base-300/70 dark:border-white/10 bg-base-100/90 px-2.5 py-1 text-[11px] shadow-inner">
                <span className="h-1.5 w-1.5 rounded-full bg-primary/70" aria-hidden />
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>
    </ParallaxCard>
  );
}

/* ===== HERO ===== */
export default function Hero() {
  const prefersReduced = useReducedMotion();

  return (
    <header id="home" className="relative isolate min-h-[92vh] overflow-visible py-16 md:py-24 lg:py-28">
      <GlowCursorLayer />
      <PromoAnahuac />

      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 btn btn-sm btn-primary">
        Saltar al contenido
      </a>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-start gap-y-12 gap-x-8 px-6 md:grid-cols-12"
      >
        {/* LEFT */}
        <div className="md:col-span-7 lg:col-span-7">
          <motion.div
            variants={item}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-base-300/70 dark:border-white/10 bg-base-100/90 dark:bg-base-100/40 px-3 py-2 text-sm shadow-inner backdrop-blur"
          >
            <span className="badge badge-info badge-sm" aria-hidden="true" />
            <span className="text-base-content/85 dark:text-neutral-content/80">Enterprise Frontend Engineering</span>
          </motion.div>

          <motion.h1
            variants={item}
            className="text-balance text-4xl md:text-5xl lg:text-6xl font-black leading-[1.05] tracking-tight"
          >
            RocketFox
            <span className="block text-base-content/80 md:mt-2 md:text-xl">
              Soluciones frontend de alto rendimiento para productos digitales.
            </span>
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-5 max-w-[62ch] text-pretty text-lg leading-relaxed text-base-content/80 dark:text-neutral-content/80"
          >
            Arquitectura, desarrollo e integración de interfaces <strong>robustas</strong>, <strong>accesibles</strong> y{" "}
            <strong>medibles</strong>. Especialistas en React, Tailwind y Motion con enfoque en calidad, escalabilidad y Core Web Vitals.
          </motion.p>

          <motion.div variants={item} className="mt-6 flex flex-wrap items-center gap-3">
            <TechPill icon={Gauge} label="SLO LCP ≤ 1.5s • CWV verde" />
            <TechPill icon={Accessibility} label="WCAG AA+ por defecto" />
            <TechPill icon={ShieldCheck} label="Auditorías y seguridad UI" />
          </motion.div>

          {/* Contacto */}
          <motion.div variants={item} className="mt-8">
            <div className="rounded-2xl border border-base-300/70 dark:border-white/10 bg-base-100/90 dark:bg-base-100/40 p-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <a href="mailto:hola@rocketfox.dev" className="btn btn-ghost h-11 md:h-12 w-full justify-start gap-2 overflow-hidden">
                  <Mail className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="flex-1 truncate" title="hola@rocketfox.dev">hola@rocketfox.dev</span>
                </a>
                <a href="https://github.com/rocketfox" className="btn btn-ghost h-11 md:h-12 w-full justify-start gap-2 overflow-hidden" aria-label="GitHub">
                  <Github className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="flex-1 truncate" title="github.com/rocketfox">github.com/rocketfox</span>
                </a>
                <a href="https://linkedin.com/in/rocketfox" className="btn btn-ghost h-11 md:h-12 w-full justify-start gap-2 overflow-hidden" aria-label="LinkedIn">
                  <Linkedin className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="flex-1 truncate" title="linkedin.com/in/rocketfox">linkedin.com/in/rocketfox</span>
                </a>
              </div>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div variants={item} className="mt-8">
            <div className="rounded-2xl border border-base-300/70 dark:border-white/10 bg-base-100/90 dark:bg-base-100/40 p-4">
              <div className="grid grid-cols-3 gap-4 text-center">
                {[
                  { k: "Entregas", v: "120+", d: "B2B • SaaS • E-commerce" },
                  { k: "Lighthouse", v: "98–100", d: "Performance & A11y" },
                  { k: "Stack", v: "React", d: "Tailwind • Motion" },
                ].map((s) => (
                  <div key={s.k} className="min-h-[84px] flex flex-col justify-between">
                    <div className="text-xs text-base-content/70 dark:text-neutral-content/70">{s.k}</div>
                    <div className="text-2xl font-bold">{s.v}</div>
                    <div className="text-xs text-base-content/70 dark:text-neutral-content/60">{s.d}</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* RIGHT */}
        <div className="md:col-span-5 lg:col-span-5">
          <div className="relative min-h-[420px] sm:min-h-[460px] lg:min-h-[520px] md:pr-6 lg:pr-10 overflow-visible">
            {/* Ventana principal con “código” (atrás visible) */}
            <motion.div
              initial={prefersReduced ? undefined : { opacity: 0, y: 8, scale: 0.98 }}
              animate={prefersReduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6 }}
              className="relative z-20 mx-auto w-full max-w-xl pointer-events-auto"
            >
              <BrowserWindow>
                <div className="relative rounded-b-2xl bg-gradient-to-b from-base-100 to-base-100/70 dark:from-base-100/70 dark:to-base-100/40 p-5">
                  <div className="h-[180px] sm:h-[220px] lg:h-[260px] overflow-auto">
                    <pre className="whitespace-pre font-mono text-[13px] leading-6 text-base-content/85 dark:text-neutral-content/80">
{`export function Button(){
  return (
    <button className="btn btn-primary">
      <Rocket className="w-4 h-4" /> Deploy
    </button>
  )
}`}
                    </pre>
                  </div>

                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: "100%" }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                    className="mt-4 h-0.5 w-0 bg-gradient-to-r from-primary via-secondary to-accent"
                  />

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <a href="#projects" className="btn btn-primary gap-2">
                      <Rocket className="h-4 w-4" aria-hidden="true" /> Casos de estudio
                    </a>
                    <a href="#services" className="btn btn-ghost">Servicios</a>
                  </div>
                </div>
              </BrowserWindow>
            </motion.div>

            {/* AppWindow más a la derecha y arriba, sin tapar el de atrás */}
            <motion.div
              initial={prefersReduced ? undefined : { opacity: 0, y: 12 }}
              whileInView={prefersReduced ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.08 }}
              className="relative mx-auto mt-6 w-full max-w-xs md:max-w-sm md:absolute md:right-[-28px] md:top-[-12px] md:mt-0 z-40 pointer-events-auto"
            >
              <AppWindow />
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Ribbon inferior */}
      <div className="relative z-10 mx-auto mt-12 md:mt-14 max-w-7xl px-6">
        <div className="rounded-2xl border border-base-300/70 dark:border-white/10 bg-base-100/90 dark:bg-base-100/40 p-4 md:p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-sm md:text-base">
              <div className="avatar">
                <div className="w-8 rounded-full ring ring-primary ring-offset-2 ring-offset-base-100">
                  <img src="https://api.dicebear.com/9.x/pixel-art/svg?seed=rocketfox" alt="Avatar" />
                </div>
              </div>
              <span className="text-base-content/80 dark:text-neutral-content/80">
                Contacto directo: <strong>hola@rocketfox.dev</strong>
              </span>
            </div>
            <div className="join">
              <a href="https://github.com/rocketfox" className="btn join-item btn-sm md:btn-md btn-ghost">
                <Github className="h-4 w-4" aria-hidden="true" /> GitHub
              </a>
              <a href="https://linkedin.com/in/rocketfox" className="btn join-item btn-sm md:btn-md btn-ghost">
                <Linkedin className="h-4 w-4" aria-hidden="true" /> LinkedIn
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
