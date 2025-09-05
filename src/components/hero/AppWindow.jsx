import React, { useMemo, useState, useEffect, useRef, useImperativeHandle, forwardRef } from "react";
import { motion, AnimatePresence, useReducedMotion, useMotionValue, useSpring } from "framer-motion";
import { LayoutGrid, Sparkles } from "lucide-react";
import SocialPhone from "./TelefonoRedSocial";

/* ========================= Helpers visuales ========================= */
function Sparkline({ data = [], stroke = 2, className = "text-primary" }) {
  const w = 100, h = 36;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const r = Math.max(1, max - min);
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1 || 1)) * w;
    const y = h - ((v - min) / r) * (h - 2) - 1;
    return [x, y];
  });
  const d = pts.map(([x, y], i) => (i ? `L ${x},${y}` : `M ${x},${y}`)).join(" ");
  const [lx, ly] = pts[pts.length - 1] ?? [0, h];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-9" preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.18" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`M0 ${h - 1}H${w}`} className="stroke-base-300/70 dark:stroke-white/10" strokeWidth="1" />
      <path d={d} className={`${className} stroke-current`} fill="none" strokeWidth={stroke} strokeLinecap="round" />
      {/* Relleno sutil para más "vida" sin peso */}
      <path d={`${d} L ${w},${h} L 0,${h} Z`} fill="url(#sparkFill)" />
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
      {/* Halo animado muy ligero */}
      <motion.div
        className="absolute rounded-full blur-[10px] opacity-40"
        style={{ width: size - 6, height: size - 6, background: "conic-gradient(var(--tw-gradient-stops))" }}
        initial={{ rotate: 0, opacity: 0.3 }}
        animate={{ rotate: 360, opacity: 0.4 }}
        transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
      />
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

/* Tilt 3D suave con resortes + rAF (corrige jitter) */
function ParallaxCard({ children, className = "", maxTilt = 10 }) {
  const prefersReduced = useReducedMotion();
  const ref = useRef(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 180, damping: 16, mass: 0.2 });
  const sry = useSpring(ry, { stiffness: 180, damping: 16, mass: 0.2 });
  const ticking = useRef(false);
  const rectRef = useRef(null);

  useEffect(() => {
    const el = ref?.current || null;
    // ref may not be attached yet; we'll observe when mounted via ResizeObserver on the element
    return () => {};
  }, []);

  useEffect(() => {
    if (prefersReduced) return;
    const el = ref.current;
    if (!el) return;

    const onMove = (e) => {
      if (e.pointerType && e.pointerType !== "mouse") return; // evita tilt en touch
      if (ticking.current) return;
      ticking.current = true;
      requestAnimationFrame(() => {
  // use cached rect when available to avoid layout thrash
  const r = rectRef.current || el.getBoundingClientRect();
  if (!rectRef.current) rectRef.current = r;
  const px = (e.clientX - r.left) / r.width;
  const py = (e.clientY - r.top) / r.height;
        rx.set((py - 0.5) * -2 * maxTilt);
        ry.set((px - 0.5) * 2 * maxTilt);
        ticking.current = false;
      });
    };
    const onLeave = () => { rx.set(0); ry.set(0); };

    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave, { passive: true });
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [prefersReduced, maxTilt, rx, ry]);

  return (
    <motion.div
      ref={ref}
      style={prefersReduced ? undefined : { rotateX: srx, rotateY: sry, transformStyle: "preserve-3d", willChange: "transform" }}
      className={className}
      whileHover={prefersReduced ? undefined : { y: -2 }}
      transition={{ type: "spring", stiffness: 140, damping: 18 }}
    >
      {children}
    </motion.div>
  );
}

function ShimmerLine() {
  return (
    <div className="absolute inset-x-0 top-0 h-0.5 overflow-hidden" aria-hidden>
      <motion.div
        className="h-full w-[200%] bg-gradient-to-r from-transparent via-primary/50 to-transparent"
        initial={{ x: "-50%" }}
        animate={{ x: "0%" }}
        transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
      />
    </div>
  );
}

function KpiCard({ title, value, delta, deltaLabel, children, delay = 0 }) {
  return (
    <motion.div
      initial={{ y: 6, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay, duration: 0.28, ease: "easeOut" }}
      className="rounded-xl border border-base-300/70 dark:border-white/10 bg-base-100/90 p-3 shadow-sm hover:shadow-md transition-shadow will-change-transform"
    >
      <div className="text-[10px] rf-subtle">{title}</div>
      <div className="mt-1 text-lg font-bold">{value}</div>
      <div className="mt-1">{children}</div>
      {typeof delta === "number" && (
        <div className="mt-1 text-[11px]">
          <span className={`font-medium ${delta >= 0 ? "text-success" : "text-error"}`}>
            {delta >= 0 ? "▲" : "▼"} {Math.abs(delta).toFixed(1)}%
          </span>{" "}
          <span className="rf-subtle">{deltaLabel}</span>
        </div>
      )}
    </motion.div>
  );
}

function useFluidTabs(tabs, active) {
  const containerRef = useRef(null);
  const btnRefs = useRef([]);
  const [slider, setSlider] = useState({ x: 0, w: 0 });
  useEffect(() => {
    const update = () => {
      const idx = tabs.indexOf(active);
      const el = btnRefs.current[idx];
      const host = containerRef.current;
      if (!el || !host) return;
      const rb = el.getBoundingClientRect();
      const rh = host.getBoundingClientRect();
      setSlider({ x: rb.left - rh.left, w: rb.width });
    };
    update();
    const ro = new ResizeObserver(update);
    btnRefs.current.forEach((b) => b && ro.observe(b));
    containerRef.current && ro.observe(containerRef.current);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [active, tabs]);
  return { containerRef, btnRefs, slider };
}

/* ========================= HUD: Toast / Hint / Finger ========================= */
const Toast = ({ children }) => (
  <motion.div
    initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
    exit={{ y: -12, opacity: 0 }}
    transition={{ type: "spring", stiffness: 260, damping: 22 }}
    className="pointer-events-none absolute left-1/2 top-6 z-50 -translate-x-1/2 rounded-full bg-base-100/95 px-3 py-1.5 text-xs shadow-xl ring-1 ring-base-300/70 dark:ring-white/10"
    aria-live="polite"
  >
    {children}
  </motion.div>
);

const Hint = ({ children }) => (
  <motion.div
    initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
    exit={{ y: 12, opacity: 0 }}
    transition={{ type: "spring", stiffness: 260, damping: 22 }}
    className="pointer-events-none absolute bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-full bg-base-100/90 px-3 py-1 text-[11px] shadow ring-1 ring-base-300/60 dark:ring-white/10"
  >
    {children}
  </motion.div>
);

function Finger({ show, path, tapSignal = 0 }) {
  const [ripples, setRipples] = useState([]);
  useEffect(() => {
    if (!show) return;
    const id = Date.now();
    setRipples((r) => [...r, id]);
    const t = setTimeout(() => setRipples((r) => r.filter((k) => k !== id)), 600);
    return () => clearTimeout(t);
  }, [tapSignal, show]);

  return (
    <motion.div
      className="pointer-events-none absolute z-50"
      initial={false}
      animate={{ left: path ? path.x.map((v) => `${v}%`) : ["50%"], top: path ? path.y.map((v) => `${v}%`) : ["50%"], opacity: show ? 1 : 0, scale: show ? 1 : 0.9 }}
      transition={{ duration: path?.dur ?? 0.45, ease: "easeInOut" }}
      style={{ width: 0, height: 0, willChange: "transform, opacity" }}
    >
      <div className="relative h-8 w-8 -translate-x-1/2 -translate-y-1/2">
        <div className="h-8 w-8 rounded-full bg-white/95 ring-2 ring-primary/80 shadow-xl" />
        {ripples.map((k) => (
          <motion.span key={k} className="pointer-events-none absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary/60" initial={{ scale: 0.6, opacity: 0.8 }} animate={{ scale: 1.7, opacity: 0 }} transition={{ duration: 0.6, ease: "easeOut" }} />
        ))}
      </div>
    </motion.div>
  );
}

/* ========================= AppPanel (con CINEMÁTICA mejorada) ========================= */
const AppPanel = forwardRef(function AppPanel(_props, ref) {
  const prefersReduced = useReducedMotion();
  const dau = useMemo(() => [32, 36, 34, 38, 42, 41, 45, 47, 44, 49, 53, 58], []);
  const ret = useMemo(() => [24, 25, 26, 27, 26, 28, 29, 30, 31, 32, 33, 35], []);
  const [uptime, setUptime] = useState(99.9);
  const [segment, setSegment] = useState("Recurrentes");
  const [menuOpen, setMenuOpen] = useState(false);
  const [scan, setScan] = useState(false);

  // HUD
  const [toast, setToast] = useState(null);
  const [hint, setHint] = useState(null);
  const [finger, setFinger] = useState({ show: false, path: { x:[50], y:[50], dur:.5 }, tap: 0 });

  // Refs para posicionar el dedo y controlar menú
  const windowRef = useRef(null);
  const optionsBtnRef = useRef(null);
  const menuItemRefs = useRef([]); // 0: Resaltar, 1: Simular alerta, 2: Optimizar
  const tabs = useMemo(() => ["Todos", "Nuevos", "Recurrentes"], []);
  const { containerRef, btnRefs, slider } = useFluidTabs(tabs, segment);

  // Espera de scan (con timeout de seguridad para evitar bloqueos)
  const scanResolvers = useRef([]);
  const awaitScan = () => new Promise((res) => {
    let resolved = false;
    const safe = setTimeout(() => { if (!resolved) { resolved = true; res(); } }, 2600);
    scanResolvers.current.push(() => { if (!resolved) { resolved = true; clearTimeout(safe); res(); } });
  });

  // Posicionar dedo en centro de un elemento -> porcentajes relativos al windowRef
  const fingerPathToEl = (el, dur = 0.45) => {
    const host = windowRef.current;
    if (!host || !el) return;
    const hb = host.getBoundingClientRect();
    const eb = el.getBoundingClientRect();
    const cx = eb.left + eb.width / 2;
    const cy = eb.top + eb.height / 2;
    const x = ((cx - hb.left) / hb.width) * 100;
    const y = ((cy - hb.top) / hb.height) * 100;
    setFinger((f) => ({ ...f, show: true, path: { x: [f.path.x.at(-1) ?? 50, x], y: [f.path.y.at(-1) ?? 50, y], dur } }));
  };
  const fingerTap = () => setFinger((f) => ({ ...f, tap: f.tap + 1 }));

  /* -------- Cinemática declarativa -------- */
  const playRef = useRef(false);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const playCinematic = async () => {
    if (prefersReduced || playRef.current) return;
    playRef.current = true;
    try {
      // Intro hint
      setHint("Explora segmentos y opciones"); await sleep(1100); setHint(null);

      // Tabs: Nuevos -> Recurrentes
      fingerPathToEl(btnRefs.current[1]); await sleep(520);
      fingerTap(); setSegment("Nuevos"); await sleep(420);
      fingerPathToEl(btnRefs.current[2]); await sleep(520);
      fingerTap(); setSegment("Recurrentes"); await sleep(420);

      // Abrir menú
      fingerPathToEl(optionsBtnRef.current, .4); await sleep(420);
      fingerTap(); setMenuOpen(true); await sleep(260);

      // Resaltar actividad (scan)
      fingerPathToEl(menuItemRefs.current[0], .38); await sleep(380);
      fingerTap(); if (scan) { setScan(false); await sleep(20); }
      setScan(true); setToast("Analizando actividad…");
      await awaitScan(); // espera sweep (resuelve también por timeout de seguridad)
      setToast(null);

      // Simular alerta
      fingerPathToEl(menuItemRefs.current[1], .36); await sleep(360);
      fingerTap(); setUptime(99.8);
      setToast("⚠️ Uptime bajó a 99.8%"); await sleep(700);

      // Optimizar
      fingerPathToEl(menuItemRefs.current[2], .36); await sleep(360);
      fingerTap(); setUptime(100); setToast("✅ Optimización aplicada"); await sleep(800);

      // Cerrar menú
      fingerPathToEl(optionsBtnRef.current, .38); await sleep(380);
      fingerTap(); setMenuOpen(false); setToast(null);

      // Salida
      setFinger((f) => ({ ...f, path: { x:[f.path.x.at(-1), 90], y:[f.path.y.at(-1), 12], dur:.6 } }));
      await sleep(620);
      setFinger((f) => ({ ...f, show: false }));
    } finally {
      await sleep(120);
      playRef.current = false;
    }
  };

  // Exponer API imperativa
  useImperativeHandle(ref, () => ({ playCinematic, runTestAnimations: playCinematic }));

  /* -------- Auto “ambient” UI -------- */
  const prefers = prefersReduced;
  const ran = useRef(false);
  useEffect(() => {
    if (prefers) return;
    if (ran.current) return;
    ran.current = true;
    // ambiente: cambia tabs/scan/uptime si NO está corriendo la cinemática
    let i = 0;
    const id = setInterval(() => {
      if (playRef.current) return;
      i = (i + 1) % 4;
      if (i === 0) { setSegment("Todos"); setMenuOpen(false); setScan(false); setUptime(99.9); }
      if (i === 1) setSegment("Nuevos");
      if (i === 2) setSegment("Recurrentes");
      if (i === 3) setScan(true);
    }, 3200);
    return () => clearInterval(id);
  }, [prefers]);

  const movingBg = {
    backgroundImage:
      "radial-gradient(24rem 16rem at 20% -20%, rgba(59,130,246,.18), transparent), radial-gradient(24rem 16rem at 120% 120%, rgba(236,72,153,.14), transparent)",
    backgroundSize: "200% 200%",
  };

  return (
    <ParallaxCard className="relative [perspective:900px]">
      {/* Marco con borde luminoso sutil */}
      <div className="relative rounded-2xl p-[1px] bg-gradient-to-br from-base-content/10 via-transparent to-base-content/10 dark:from-white/10 dark:to-white/10">
        <div ref={windowRef} className="relative overflow-hidden rounded-2xl rf-window p-4">
          {/* HUD */}
          <AnimatePresence>{toast && <Toast>{toast}</Toast>}</AnimatePresence>
          <AnimatePresence>{hint && <Hint>{hint}</Hint>}</AnimatePresence>
          <Finger show={finger.show} path={finger.path} tapSignal={finger.tap} />

          {/* Decor: shimmer y orbes */}
          <ShimmerLine />
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
            <motion.div
              className="absolute inset-0 rf-gridmask bg-[linear-gradient(to_right,rgba(0,0,0,.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,.06)_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,rgba(255,255,255,.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,.06)_1px,transparent_1px)]"
              style={movingBg}
              animate={prefersReduced ? undefined : { backgroundPosition: ["0% 50%", "100% 50%"] }}
              transition={{ duration: 18, repeat: prefersReduced ? 0 : Infinity, ease: "linear" }}
            />
            <div className="absolute -top-24 -right-16 h-48 w-48 rounded-full blur-3xl opacity-25 bg-gradient-to-tr from-primary/40 via-secondary/30 to-accent/30" />
            <div className="absolute -bottom-24 -left-16 h-52 w-52 rounded-full blur-3xl opacity-20 bg-gradient-to-br from-secondary/40 via-primary/30 to-info/30" />
          </div>

          {/* Header */}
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
              <span className="relative inline-flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-info/50" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-info shadow-[0_0_10px_rgba(56,189,248,.6)]" />
              </span>
              <span className="text-[11px] rf-subtle">Live</span>
            </div>
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-3 gap-3">
            <KpiCard title="DAU" value="5.8k" delta={3.2} deltaLabel="vs día anterior" delay={0.05}>
              <Sparkline data={dau} className="text-primary" />
            </KpiCard>
            <KpiCard title="Retención 7d" value="35%" delta={1.8} deltaLabel="tendencia" delay={0.12}>
              <Sparkline data={ret} className="text-secondary" />
            </KpiCard>
            <motion.div
              initial={{ y: 6, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.18, duration: 0.28, ease: "easeOut" }}
              className="grid place-items-center rounded-xl border border-base-300/70 dark:border-white/10 bg-base-100/90 p-3 shadow-sm"
            >
              <Donut value={uptime} />
            </motion.div>
          </div>

          {/* Tabs */}
          <div className="mt-3 flex items-center justify-between gap-2">
            <div ref={containerRef} className="relative inline-flex rounded-full bg-base-200/70 p-1 ring-1 ring-base-300/60 dark:ring-white/10" role="tablist" aria-label="Segmentos">
              <motion.span
                className="absolute top-1 bottom-1 rounded-full bg-base-100 shadow-sm will-change-transform"
                initial={false}
                animate={{ x: slider.x, width: slider.w }}
                transition={{ type: "spring", stiffness: 260, damping: 26 }}
                aria-hidden
              />
              {["Todos", "Nuevos", "Recurrentes"].map((t, i) => (
                <button
                  key={t}
                  ref={(el) => (btnRefs.current[i] = el)}
                  role="tab"
                  aria-selected={segment === t}
                  onClick={() => setSegment(t)}
                  className={`relative z-10 px-3 py-1.5 text-xs font-medium rounded-full ${segment === t ? "text-base-content" : "rf-subtle"}`}
                >
                  {t.toUpperCase()}
                </button>
              ))}
            </div>

            <div className="relative">
              <button ref={optionsBtnRef} onClick={() => setMenuOpen((v) => !v)} className="btn btn-ghost btn-xs" aria-haspopup="menu" aria-expanded={menuOpen}>
                Opciones
              </button>
              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    className="absolute right-0 z-20 mt-2 w-40 overflow-hidden rounded-xl border border-base-300/70 dark:border-white/10 bg-base-100/95 shadow-xl backdrop-blur"
                    role="menu"
                  >
                    <ul className="menu menu-compact text-sm">
                      {["Resaltar actividad", "Simular alerta", "Optimizar"].map((label, i) => (
                        <li key={label}>
                          <button
                            ref={(el) => (menuItemRefs.current[i] = el)}
                            role="menuitem"
                            onClick={() => {
                              if (i === 0) setScan(true);
                              if (i === 1) setUptime(99.8);
                              if (i === 2) setUptime(100);
                            }}
                          >
                            {label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Gráfica principal */}
          <div className="relative mt-3 overflow-hidden rounded-xl border border-base-300/70 dark:border-white/10 bg-base-100/90 p-3">
            <div className="mb-2 flex items-center justify-between">
              <div className="text-xs font-medium">Actividad</div>
              <div className={`badge badge-xs ${segment === "Recurrentes" ? "badge-primary" : "badge-ghost"}`}>{segment}</div>
            </div>
            <div role="img" aria-label="Tendencia de actividad" className="relative h-20">
              <div className="flex h-full items-end gap-1.5 will-change-transform">
                {Array.from({ length: 32 }).map((_, i) => {
                  const base = 22 + Math.abs(Math.sin(i * 0.42)) * 70;
                  const boost = segment === "Recurrentes" ? 10 : segment === "Nuevos" ? 4 : 0;
                  const hh = Math.min(100, base + boost);
                  return (
                    <motion.div
                      key={i}
                      initial={{ height: `${hh - 10}%` }}
                      animate={{ height: `${hh}%` }}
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
                    initial={{ x: "-20%", opacity: 0.6 }}
                    animate={{ x: ["-20%", "120%"], opacity: [0.6, 0.8, 0.6] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 2.2, ease: "easeInOut" }}
                    className="pointer-events-none absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-base-content/10 to-transparent dark:via-white/10 mix-blend-soft-light"
                    onAnimationComplete={() => {
                      setScan(false);
                      scanResolvers.current.forEach((fn) => fn());
                      scanResolvers.current = [];
                    }}
                    aria-hidden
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

          {/* Sello vistoso en esquina */}
          <div className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1 rounded-full bg-base-100/80 px-2 py-0.5 text-[10px] shadow ring-1 ring-base-300/60 dark:ring-white/10">
            <Sparkles className="h-3.5 w-3.5 text-primary" /> HUD mejorada
          </div>
        </div>
      </div>
    </ParallaxCard>
  );
});

/* ========================= AppWindow (switcher con trigger de cinemática) ========================= */
export default function AppWindow() {
  const prefers = useReducedMotion();
  const [mode, setMode] = useState("social"); // inicia con la red social
  const appPanelRef = useRef(null);

  // Duraciones visibles de cada escena (ligero ajuste)
  const DUR = { social: 9000, app: 7200 };

  // Dispara la cinemática de App al entrar a ese modo
  useEffect(() => {
    if (prefers) return;
    if (mode === "app") {
      appPanelRef.current?.playCinematic?.();
    }
  }, [mode, prefers]);

  // Scheduler estable (un timeout por cambio de modo)
  const timerRef = useRef(null);
  useEffect(() => {
    if (prefers) return () => {};
    if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; }
    const wait = DUR[mode] ?? 5000;
    timerRef.current = setTimeout(() => { setMode((prev) => (prev === "app" ? "social" : "app")); }, wait);
    return () => { if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null; } };
  }, [mode, prefers]);

  const isSocial = mode === "social";

  return (
    <div className="relative grid place-items-center">
      {/* SocialPhone */}
      <motion.div
        className="col-start-1 row-start-1"
        initial={false}
        animate={{ opacity: isSocial ? 1 : 0, scale: isSocial ? 1 : 0.98, y: isSocial ? 0 : 6 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
        style={{ pointerEvents: isSocial ? "auto" : "none" }}
        aria-hidden={!isSocial}
      >
        <SocialPhone />
      </motion.div>

      {/* AppPanel */}
      <motion.div
        className="col-start-1 row-start-1"
        initial={false}
        animate={{ opacity: isSocial ? 0 : 1, scale: isSocial ? 0.98 : 1, y: isSocial ? -6 : 0 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
        style={{ pointerEvents: isSocial ? "none" : "auto" }}
        aria-hidden={isSocial}
      >
        <AppPanel ref={appPanelRef} />
      </motion.div>
    </div>
  );
}
