import React, { useState, useRef, useLayoutEffect, useEffect, useMemo, memo } from "react";
import { motion, AnimatePresence, MotionConfig, useReducedMotion } from "framer-motion";
import { Camera, Send, Heart, MessageCircle, Bookmark, MoreHorizontal, Home, Search, PlusSquare, User, MapPin, ChevronLeft, ChevronRight, RotateCcw, Plus } from "lucide-react";

/* =================== Config =================== */
const UI_BASE = 0.3; // Animación UI estándar (rápida y natural)
const UI_EASE = "easeInOut";
const LOOP_DEMO = true; // repetir la escena automáticamente
const LOOP_PAUSE_MS = 1600; // pausa entre repeticiones

/* =================== Util: imágenes responsive 4:5 =================== */
const img4x5 = (seed, w = 1200, h = 1500) => `https://picsum.photos/seed/${encodeURIComponent(seed)}/${w}/${h}`;
function src4x5(seed, base = 420) {
  const widths = [320, 360, 420, 540, 720, 960, 1200];
  return {
    src: img4x5(seed, base, Math.round((base * 5) / 4)),
    srcSet: widths.map((w) => `${img4x5(seed, w, Math.round((w * 5) / 4))} ${w}w`).join(", "),
    sizes: "(max-width: 420px) calc(100vw - 32px), 320px",
    seed,
  };
}

/* =================== Shimmer (skeleton) =================== */
const Shimmer = ({ className = "" }) => (
  <div className={`relative overflow-hidden ${className}`} aria-hidden>
    <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-base-200 via-base-300 to-base-200" />
  </div>
);

/* =================== Imagen segura (fallback) =================== */
function SafeImage({ primary, fallbacks = [], alt = "", className = "", onLoad, ...rest }) {
  const pool = useMemo(() => [primary, ...fallbacks].filter(Boolean), [primary, fallbacks]);
  const [idx, setIdx] = useState(0);
  const broken = idx < 0 || pool.length === 0;

  if (broken) {
    return (
      <div
        role="img"
        aria-label={alt || "Imagen no disponible"}
        className={className}
        style={{ background: "repeating-linear-gradient(45deg,#eee,#eee 10px,#e6e6e6 10px,#e6e6e6 20px)" }}
      />
    );
  }

  return (
    <img
      {...rest}
      src={pool[idx]}
      alt={alt}
      className={className}
      onLoad={onLoad}
      onError={() => setIdx((i) => (i + 1 < pool.length ? i + 1 : -1))}
    />
  );
}

/* ========== Estilos globales (gutter + scrollbar + limpieza) ========== */
const GlobalFix = memo(() => (
  <style>{`
    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
    .no-scrollbar::-webkit-scrollbar { display: none; }
    .scroll-sym { scrollbar-gutter: stable both-edges; overscroll-behavior: contain; }
    .px-safe { padding-left: max(12px, env(safe-area-inset-left)); padding-right: max(12px, env(safe-area-inset-right)); }
    .pb-safe { padding-bottom: max(8px, env(safe-area-inset-bottom)); }
    .mockup-phone .mockup-phone-display { padding: 0 !important; background: transparent !important; }
    .tap-target { min-width: 36px; min-height: 36px; }
  `}</style>
));

/* ========== Tema: sincroniza con la página (Navbar) ========== */
function usePageTheme() {
  const getTheme = () => {
    try {
      const root = document.documentElement;
      const dt = root.getAttribute("data-theme");
      if (dt === "cupcake" || dt === "dark") return dt;
      return root.classList.contains("dark") ? "dark" : "cupcake";
    } catch {
      return "cupcake";
    }
  };
  const [theme, setTheme] = useState(getTheme);
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === "rf-theme") {
        setTheme(getTheme());
      }
    };
    window.addEventListener("storage", onStorage);
    const mo = new MutationObserver(() => setTheme(getTheme()));
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
    return () => {
      window.removeEventListener("storage", onStorage);
      mo.disconnect();
    };
  }, []);
  return theme; // "cupcake" | "dark"
}

/* ========== Autoplay al entrar a viewport ========== */
function useAutoplayTrigger({ threshold = 0.45 } = {}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setVisible(true)), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return { containerRef: ref, visible };
}

/* ========== Shell DaisyUI con CLIPPING exacto (responsive) ========== */
function PhoneShell({ children, borderClass = "", theme = "cupcake" }) {
  const displayRef = useRef(null);
  const [maskR, setMaskR] = useState(null);

  useLayoutEffect(() => {
    const el = displayRef.current;
    if (!el) return;
    let p = el, r = 0;
    while (p && r === 0) { const cs = getComputedStyle(p); r = parseFloat(cs.borderTopLeftRadius) || 0; p = p.parentElement; }
    setMaskR(r ? Math.max(0, r - 3) : 22); // micro-ajuste anti-halo
  }, []);

  // Gradiente sutil diferente en claro/oscuro (para no "lavar" el fondo en claro)
  // En cupcake evitamos tintes para respetar 100% la paleta del tema
  const overlayCupcake = "bg-transparent";
  const overlayDark = "bg-[radial-gradient(60%_40%_at_70%_18%,rgba(236,72,153,.06),transparent_65%),radial-gradient(55%_38%_at_28%_10%,rgba(79,70,229,.06),transparent_60%),radial-gradient(58%_40%_at_80%_62%,rgba(251,146,60,.05),transparent_65%)]";
  const overlayClass = theme === "dark" ? overlayDark : overlayCupcake;

  return (
    <div className={`mockup-phone ${borderClass} mx-auto`} style={{ width: 'min(320px, calc(100vw - 32px))' }} data-theme={theme}>
      <div className="mockup-phone-camera" />
      <div className="mockup-phone-display" ref={displayRef}>
        {/* Ratio compacto y estable */}
        <div className="relative w-full aspect-[9/17] md:aspect-[9/16] overflow-hidden shadow-[inset_0_0_0_1px_rgba(0,0,0,0.04)]" style={{ borderRadius: maskR ? `${maskR}px` : undefined }}>
          {/* Fondo ultraligero sensible a tema */}
          <div className={`absolute inset-0 ${overlayClass}`} />
          <div className="absolute inset-0 bg-base-100" />
          <div className="relative z-10 h-full">{children}</div>
        </div>
      </div>
    </div>
  );
}

/* =================== HUD =================== */
const Toast = memo(function Toast({ children }) {
  return (
    <motion.div initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} transition={{ type: "spring", stiffness: 260, damping: 22 }} className="pointer-events-none absolute left-1/2 top-9 z-50 -translate-x-1/2 rounded-full bg-base-100/95 px-3 py-1.5 text-xs shadow-xl ring-1 ring-base-300/70 dark:ring-white/10" aria-live="polite" role="status">
      {children}
    </motion.div>
  );
});
const Hint = memo(function Hint({ children }) {
  return (
    <motion.div initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 12, opacity: 0 }} transition={{ type: "spring", stiffness: 260, damping: 22 }} className="pointer-events-none absolute bottom-16 left-1/2 z-50 -translate-x-1/2 rounded-full bg-base-100/90 px-3 py-1 text-[11px] shadow ring-1 ring-base-300/60 dark:ring-white/10">
      {children}
    </motion.div>
  );
});

/* ===== “Dedo” con ripple + path keyframes (más real) ===== */
const Finger = memo(function Finger({ show, path, tapSignal = 0 }) {
  const [ripples, setRipples] = useState([]);
  useEffect(() => {
    if (!show) return;
    const id = Date.now(); setRipples((r) => [...r, id]);
    const t = setTimeout(() => setRipples((r) => r.filter((k) => k !== id)), 600);
    return () => clearTimeout(t);
  }, [tapSignal, show]);
  return (
    <motion.div className="pointer-events-none absolute z-50" initial={false} animate={{ left: path ? path.x.map((v) => `${v}%`) : ["50%"], top: path ? path.y.map((v) => `${v}%`) : ["50%"], opacity: show ? 1 : 0, scale: show ? 1 : 0.9 }} transition={{ duration: path?.dur ?? 0.5, ease: "easeInOut" }} style={{ width: 0, height: 0 }}>
      <div className="relative h-8 w-8 -translate-x-1/2 -translate-y-1/2">
        <div className="h-8 w-8 rounded-full bg-white/95 ring-2 ring-primary/80 shadow-xl" />
        {ripples.map((k) => (
          <motion.span key={k} className="pointer-events-none absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary/60" initial={{ scale: 0.6, opacity: 0.8 }} animate={{ scale: 1.7, opacity: 0 }} transition={{ duration: 0.6, ease: "easeOut" }} />
        ))}
      </div>
    </motion.div>
  );
});

/* =================== Story =================== */
const Story = memo(function Story({ name, url, isYou }) {
  const avatarFallbacks = useMemo(() => [
    img4x5("avatar-fallback-1", 128, 128),
    img4x5("avatar-fallback-2", 128, 128),
    img4x5("avatar-fallback-3", 128, 128),
  ], []);

  return (
    <div className="snap-start shrink-0 w-[58px] flex flex-col items-center gap-1">
      <div className={`relative rounded-full p-[2px] ${isYou ? 'bg-gradient-to-tr from-emerald-500 via-cyan-500 to-blue-500' : 'bg-gradient-to-tr from-pink-500 via-fuchsia-500 to-amber-400'}`}>
        <div className="rounded-full p-[2px] bg-white dark:bg-neutral-900">
          <SafeImage
            primary={url}
            fallbacks={avatarFallbacks}
            alt={`Historia de ${name}`}
            width={40}
            height={40}
            loading="lazy"
            decoding="async"
            className="h-10 w-10 rounded-full object-cover"
            style={{ aspectRatio: "1/1" }}
          />
          {isYou && (
            <span className="absolute -bottom-1 -right-1 grid h-5 w-5 place-items-center rounded-full bg-primary text-white shadow ring-2 ring-base-100">
              <Plus className="h-3.5 w-3.5" />
            </span>
          )}
        </div>
      </div>
      <span className="max-w-12 truncate text-[10px]">{name}</span>
    </div>
  );
});

/* =================== Controles accesibles reutilizables =================== */
function IconBtn({ children, className = "", ...props }) {
  return (
    <button {...props} className={`btn btn-ghost btn-xs tap-target px-1 ${className}`}>{children}</button>
  );
}

/* =================== Carrusel =================== */
const MediaCarousel = memo(function MediaCarousel({ images = [], advanceSignal = 0 }) {
  const [[index, dir], setIndex] = useState([0, 0]);
  const [loaded, setLoaded] = useState({}); // blur-up hasta que cargue
  const prev = useRef(advanceSignal);
  const len = images.length;
  const paginate = (d) => setIndex(([i]) => [(i + d + len) % len, d]);

  const fallbacks = useMemo(() => [
    img4x5("fallback-a"),
    img4x5("fallback-b"),
    img4x5("fallback-c"),
  ], []);

  // Prefetch de la siguiente/prev
  useEffect(() => {
    if (!len) return;
    const next = (index + 1) % len;
    const prevI = (index - 1 + len) % len;
    [images[next], images[prevI]].forEach((src) => { if (!src) return; const i = new Image(); i.fetchpriority = "low"; i.src = src; });
  }, [index, images, len]);

  useEffect(() => { if (advanceSignal !== prev.current) { prev.current = advanceSignal; paginate(1); } }, [advanceSignal]); // eslint-disable-line

  const onDragEnd = (_e, info) => {
    if (info.offset.x < -40) paginate(1);
    if (info.offset.x > 40) paginate(-1);
  };

  if (len === 0) {
    return <div className="aspect-[4/5] w-full overflow-hidden bg-base-200 rounded-sm" />;
  }

  return (
    <div className="relative">
      <div className="aspect-[4/5] w-full overflow-hidden bg-base-200 rounded-sm">
        {!loaded[index] && <Shimmer className="absolute inset-0" />}
        <AnimatePresence initial={false} custom={dir}>
          <motion.picture key={index} className="block h-full w-full" custom={dir} initial={{ x: dir >= 0 ? 80 : -80, opacity: 0.5 }} animate={{ x: 0, opacity: 1 }} exit={{ x: dir >= 0 ? -80 : 80, opacity: 0 }} transition={{ type: "spring", stiffness: 320, damping: 28 }}>
            <motion.div className="h-full w-full" initial={{ scale: 1.006 }} animate={{ scale: 1 }} transition={{ duration: 0.35 }}>
              <SafeImage
                primary={images[index]}
                fallbacks={fallbacks}
                alt=""
                width={800}
                height={1000}
                loading="eager"
                decoding="async"
                sizes="(max-width: 420px) calc(100vw - 32px), 320px"
                className={`h-full w-full object-cover ${loaded[index] ? '' : 'blur-sm'} transition-[filter] duration-300`}
                onLoad={() => setLoaded((m) => ({ ...m, [index]: true }))}
              />
            </motion.div>
          </motion.picture>
        </AnimatePresence>
        {/* Capa de drag para swipe manual */}
        <motion.div drag="x" dragConstraints={{ left: 0, right: 0 }} onDragEnd={onDragEnd} className="absolute inset-0" />
      </div>

      {len > 1 && (
        <>
          <IconBtn aria-label="Anterior" onClick={() => paginate(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/30 text-white">
            <ChevronLeft className="h-5 w-5" />
          </IconBtn>
          <IconBtn aria-label="Siguiente" onClick={() => paginate(1)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/30 text-white">
            <ChevronRight className="h-5 w-5" />
          </IconBtn>

          {/* Indicadores mejorados */}
          <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1">
            {images.map((_, i) => (
              <span key={i} className={`h-1.5 rounded-full ${i === index ? 'w-4 bg-white' : 'w-1.5 bg-white/50'}`} />
            ))}
          </div>

          <div className="absolute right-2 top-2 rounded-full bg-black/40 px-2 py-0.5 text-[11px] font-medium text-white">
            {index + 1}/{len}
          </div>
        </>
      )}
    </div>
  );
});

/* =================== Post =================== */
const Post = memo(function Post({ user, images = [], caption, time = "Hace 2 h", initialLikes = 128, demoLikeSignal = 0, demoSaveSignal = 0, demoAdvanceSignal = 0, }) {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likes, setLikes] = useState(initialLikes);
  const [burst, setBurst] = useState(false);
  const lastTap = useRef(0);
  const prevLike = useRef(demoLikeSignal);
  const prevSave = useRef(demoSaveSignal);

  useEffect(() => {
    if (demoLikeSignal !== prevLike.current) {
      prevLike.current = demoLikeSignal;
      if (!liked) { setLiked(true); setLikes((c) => c + 1); }
      setBurst(true);
      const t = setTimeout(() => setBurst(false), 650);
      return () => clearTimeout(t);
    }
  }, [demoLikeSignal, liked]);

  useEffect(() => { if (demoSaveSignal !== prevSave.current) { prevSave.current = demoSaveSignal; setSaved((v) => !v); } }, [demoSaveSignal]);

  const toggleLike = () => { setLiked((v) => { const nv = !v; setLikes((c) => (nv ? c + 1 : c - 1)); return nv; }); };

  const onMediaTap = () => {
    const now = performance.now();
    if (now - lastTap.current < 320) {
      if (!liked) toggleLike();
      setBurst(true);
      setTimeout(() => setBurst(false), 650);
    }
    lastTap.current = now;
  };

  // Fallbacks de avatar
  const avatarFallbacks = useMemo(() => [
    img4x5("avatar-fallback-x", 128, 128),
    img4x5("avatar-fallback-y", 128, 128),
  ], []);

  return (
    <article className="overflow-hidden rounded-xl bg-base-100 shadow-sm ring-1 ring-base-300/60 dark:ring-white/10">
      {/* Header */}
      <header className="flex items-center justify-between px-3 py-2">
        <div className="flex items-center gap-2">
          <SafeImage
            primary={user.avatar}
            fallbacks={avatarFallbacks}
            alt={`Avatar de ${user.handle}`}
            width={28}
            height={28}
            loading="lazy"
            decoding="async"
            className="h-7 w-7 rounded-full object-cover"
            style={{ aspectRatio: "1/1" }}
          />
          <div className="leading-tight">
            <div className="text-xs font-semibold">{user.handle}</div>
            <div className="flex items-center gap-1 text-[10px] text-base-content/60">
              <MapPin className="h-3.5 w-3.5" aria-hidden /> {user.location}
            </div>
          </div>
        </div>
        <IconBtn aria-label="Más opciones" className="px-1"><MoreHorizontal className="h-5 w-5 opacity-70" /></IconBtn>
      </header>

      {/* Media */}
      <div className="relative select-none overflow-hidden" onPointerDown={onMediaTap}>
        <MediaCarousel images={images} advanceSignal={demoAdvanceSignal} />
        <AnimatePresence>
          {burst && (
            <motion.div key="heart-burst" className="pointer-events-none absolute inset-0 grid place-items-center" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1.12, opacity: 1 }} exit={{ scale: 0.92, opacity: 0 }} transition={{ type: "spring", stiffness: 320, damping: 20 }}>
              <Heart className="h-20 w-20 fill-white text-white drop-shadow-[0_8px_18px_rgba(0,0,0,0.35)]" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between px-2.5 pt-2">
        <div className="flex items-center gap-1.5">
          <IconBtn className={`${liked ? "text-rose-500" : ""}`} onClick={toggleLike} aria-pressed={liked} aria-label={liked ? 'Quitar me gusta' : 'Dar me gusta'}>
            <Heart className={`h-6 w-6 ${liked ? "fill-current" : ""}`} />
          </IconBtn>
          <IconBtn aria-label="Comentar"><MessageCircle className="h-6 w-6" /></IconBtn>
          <IconBtn aria-label="Compartir"><Send className="h-6 w-6" /></IconBtn>
        </div>
        <IconBtn className={`${saved ? "text-yellow-500" : ""}`} onClick={() => setSaved((v) => !v)} aria-pressed={saved} aria-label={saved ? 'Quitar de guardados' : 'Guardar'}>
          <Bookmark className={`h-6 w-6 ${saved ? "fill-current" : ""}`} />
        </IconBtn>
      </div>

      {/* Meta */}
      <div className="px-3 pb-3 pt-1 text-[12px]">
        <motion.div key={likes} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "tween", duration: 0.22, ease: UI_EASE }} className="font-semibold" aria-live="polite">
          {likes.toLocaleString("es-MX")} Me gusta
        </motion.div>
        <div className="mt-1">
          <span className="font-semibold">{user.handle}</span>{" "}
          <span>{caption}</span>
        </div>
        <div className="mt-1 text-[10px] uppercase text-base-content/50">{time}</div>
      </div>
    </article>
  );
});

/* ========== Director: guion declarativo con async/await (más pulido) ========== */
function useDirector(api) {
  const timers = useRef([]);
  const running = useRef(false);
  const sleep = (ms) => new Promise((res) => timers.current.push(setTimeout(res, ms)));
  const clearAll = () => { timers.current.forEach(clearTimeout); timers.current = []; running.current = false; };

  const play = async () => {
    if (running.current) return;
    running.current = true;

    const { setHint, setToast, setFinger, fingerTap, like1, save1, adv1, like2, feedEl } = api;

    // Intro
    setHint("Doble tap para dar ❤️"); await sleep(1200); setHint(null);

    // Dedo baja a 1er post
    setFinger({ show: true, path: { x: [50, 50], y: [30, 54], dur: .55 }, tap: 0 }); await sleep(600);

    // Doble tap (like)
    fingerTap(); await sleep(220); fingerTap(); like1(); await sleep(400);

    // Guardar
    setFinger({ show: true, path: { x: [50, 86], y: [54, 79], dur: .45 }, tap: 0 }); await sleep(480);
    fingerTap(); save1(); setToast("Guardado en Colecciones"); await sleep(800); setToast(null);

    // Swipe izquierda suave → siguiente imagen (dos veces)
    setFinger({ show: true, path: { x: [72, 42], y: [54, 54], dur: .45 }, tap: 0 }); await sleep(460);
    adv1(); await sleep(280);
    setFinger({ show: true, path: { x: [66, 38], y: [54, 54], dur: .45 }, tap: 0 }); await sleep(460);
    adv1(); await sleep(340);

    // Scroll al segundo post
    if (feedEl?.current) { feedEl.current.scrollTo({ top: feedEl.current.scrollTop + 430, behavior: "smooth" }); }
    setFinger({ show: true, path: { x: [50, 50], y: [70, 88], dur: .55 }, tap: 0 }); await sleep(650);

    // Doble tap post 2
    fingerTap(); await sleep(220); fingerTap(); like2(); await sleep(300);

    // Mensaje y salida
    setToast('Ana comentó: “🔥”'); await sleep(900); setToast(null);
    setFinger({ show: true, path: { x: [50, 82], y: [88, 18], dur: .7 }, tap: 0 }); await sleep(720);
    setFinger({ show: false, path: { x: [82], y: [18], dur: .2 }, tap: 0 }); await sleep(200);

    running.current = false;
  };

  return { play, stop: clearAll, isRunning: () => running.current };
}

/* =================== Bottom Nav (centrada, linda y accesible) =================== */
function BottomNav({ active = 'home', onChange = () => {} }) {
  const tabs = [
    { id: 'home', label: 'Inicio', icon: Home },
    { id: 'search', label: 'Buscar', icon: Search },
    { id: 'new', label: 'Nuevo', icon: PlusSquare },
    { id: 'profile', label: 'Perfil', icon: User },
  ];

  const onKey = (e) => {
    const order = tabs.map(t => t.id);
    const i = order.indexOf(active);
    if (e.key === 'ArrowRight') onChange(order[(i + 1) % order.length]);
    if (e.key === 'ArrowLeft') onChange(order[(i - 1 + order.length) % order.length]);
  };

  return (
    <nav role="tablist" aria-label="Navegación principal" className="mx-auto w-full px-2" onKeyDown={onKey}>
      <div className="relative mx-auto max-w-[260px] rounded-full border border-base-300/60 bg-base-100/80 backdrop-blur supports-[backdrop-filter]:bg-base-100/60 py-1.5 shadow-sm dark:border-white/10">
        <ul className="relative flex items-center justify-evenly">
          {tabs.map(({ id, label, icon: Icon }) => {
            const isActive = active === id;
            return (
              <li key={id} className="relative list-none">
                {isActive && (
                  <motion.span layoutId="nav-pill" className="absolute inset-[-6px] rounded-full bg-primary/10" />
                )}
                <motion.button
                  role="tab"
                  aria-selected={isActive}
                  aria-label={label}
                  onClick={() => onChange(id)}
                  className={`relative grid place-items-center tap-target px-2`}
                  whileTap={{ scale: 0.92 }}
                  transition={{ duration: 0.15 }}
                >
                  <Icon className={`h-5 w-5 ${isActive ? 'text-primary' : ''}`} aria-hidden />
                  {isActive && (
                    <motion.span layoutId="active-dot" className="absolute -bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-primary" />
                  )}
                </motion.button>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}

/* =================== App Social (AUTOPLAY + súper pulido + responsive) =================== */
export default function SocialPhone() {
  const prefersReduced = useReducedMotion();
  const saveData = typeof navigator !== "undefined" && navigator.connection && navigator.connection.saveData;
  const theme = usePageTheme();

  const user = useMemo(() => ({ handle: "leon_gto", avatar: img4x5("avatar-leon_gto-face", 128, 128), location: "León, Gto" }), []);

  // Imágenes con srcset (mejor para diferentes anchos)
  const post1Images = useMemo(() => [src4x5("foro-leon-1"), src4x5("foro-leon-2"), src4x5("foro-leon-3")].map((o) => o.src), []);
  const post2Images = useMemo(() => [src4x5("centro-leon-1"), src4x5("centro-leon-2")].map((o) => o.src), []);

  // Precarga mínima: SOLO la primera del primer post, y solo si no hay ahorro de datos
  useEffect(() => { if (saveData) return; const i = new Image(); i.fetchpriority = "high"; i.decoding = "async"; i.src = post1Images[0]; }, [post1Images, saveData]);

  // Señales de demo
  const [sLike1, setLike1] = useState(0);
  const [sSave1, setSave1] = useState(0);
  const [sAdv1, setAdv1] = useState(0);
  const [sLike2, setLike2] = useState(0);

  const [toast, setToast] = useState(null);
  const [hint, setHint] = useState(null);
  const [finger, setFinger] = useState({ show: false, path: { x: [50], y: [50], dur: .5 }, tap: 0 });
  const fingerTap = () => setFinger((f) => ({ ...f, tap: f.tap + 1 }));

  const feedRef = useRef(null);
  const phoneRef = useRef(null);
  const { containerRef, visible } = useAutoplayTrigger({ threshold: 0.45 });

  // Director (guion)
  const director = useDirector({ setHint, setToast, setFinger, fingerTap, like1: () => setLike1((n) => n + 1), save1: () => setSave1((n) => n + 1), adv1: () => setAdv1((n) => n + 1), like2: () => setLike2((n) => n + 1), feedEl: feedRef });

  // Reset para cada toma
  const resetScene = () => { setToast(null); setHint(null); setFinger({ show: false, path: { x: [50], y: [50], dur: .5 }, tap: 0 }); setLike1(0); setSave1(0); setAdv1(0); setLike2(0); feedRef.current?.scrollTo({ top: 0, behavior: "auto" }); };

  // Autoplay al entrar a viewport
  useEffect(() => { if (!visible || prefersReduced) return; resetScene(); director.play(); }, [visible, prefersReduced]); // eslint-disable-line

  // Loop automático (evitamos consumo si ahorro de datos)
  useEffect(() => { if (!visible || prefersReduced || !LOOP_DEMO || saveData) return; const TOTAL = 7600 + LOOP_PAUSE_MS; const id = setInterval(() => { resetScene(); director.play(); }, TOTAL); return () => clearInterval(id); }, [visible, prefersReduced, saveData]); // eslint-disable-line

  // Centrar el mockup al verse
  useEffect(() => { if (visible) phoneRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }); }, [visible]);

  const stories = useMemo(() => ([
    { name: "Tú", url: img4x5("story-you-face", 160, 160), isYou: true },
    { name: "Ana", url: img4x5("story-ana-face", 160, 160) },
    { name: "Carlos", url: img4x5("story-carlos-face", 160, 160) },
    { name: "Sofi", url: img4x5("story-sofi-face", 160, 160) },
    { name: "Marco", url: img4x5("story-marco-face", 160, 160) },
  ]), []);

  const [activeTab, setActiveTab] = useState('home');

  // Transition global sensible a reduce-motion
  const motionTransition = prefersReduced ? { duration: 0.001 } : { duration: UI_BASE, ease: UI_EASE };

  return (
    <MotionConfig transition={motionTransition}>
      <GlobalFix />
      <div ref={containerRef} className="grid place-items-center px-4 sm:px-0">
        <motion.div ref={phoneRef} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
          <PhoneShell
            theme={theme}
            borderClass={theme === "dark" ? "ring-1 ring-white/10" : "ring-1 ring-base-300/60"}
          >
            {/* HUD */}
            <AnimatePresence>{toast && <Toast>{toast}</Toast>}</AnimatePresence>
            <AnimatePresence>{hint && <Hint>{hint}</Hint>}</AnimatePresence>
            <Finger show={finger.show} path={finger.path} tapSignal={finger.tap} />

            {/* Repetir manual */}
            <button onClick={() => { director.stop(); resetScene(); director.play(); }} className="btn btn-ghost btn-xs absolute right-2 top-2 z-50" aria-label="Repetir demo" title="Repetir demo">
              <RotateCcw className="h-4 w-4" />
            </button>

            {/* Layout interno */}
            <div className="px-safe grid h-full grid-rows-[auto,1fr,auto] min-h-0">
              {/* Top bar */}
              <div className="flex items-center justify-between pt-2 pb-2">
                <IconBtn aria-label="Cámara"><Camera className="h-5 w-5" /></IconBtn>
                <div className="text-[13px] font-extrabold tracking-tight">
                  <span className="bg-gradient-to-r from-pink-500 via-fuchsia-500 to-amber-400 bg-clip-text text-transparent">Foro León</span>
                </div>
                <IconBtn aria-label="Enviar"><Send className="h-5 w-5" /></IconBtn>
              </div>

              {/* Feed */}
              <div ref={feedRef} className="relative min-h-0 overflow-y-auto no-scrollbar scroll-sym pb-2">
                {/* Fades cinematográficos */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-base-100/95 to-transparent" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-base-100/95 to-transparent" />

                {/* Historias: carrusel horizontal con snap */}
                <div className="mb-2 flex items-center gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory pr-1">
                  {stories.map((s) => <Story key={s.name} {...s} />)}
                </div>

                {/* Posts */}
                <div className="space-y-3">
                  <Post user={user} images={post1Images} caption="Atardecer en el Arco de la Calzada. #ForoLeón" initialLikes={1284} demoLikeSignal={sLike1} demoSaveSignal={sSave1} demoAdvanceSignal={sAdv1} />
                  <Post user={{ handle: "catedral_leon", avatar: img4x5("avatar-catedral-face", 128, 128), location: "Centro, León" }} images={post2Images} caption="Arquitectura que inspira. #León #Centro" initialLikes={847} time="Hace 4 h" demoLikeSignal={sLike2} />
                </div>
              </div>

              {/* Bottom nav — centrada, simétrica y linda */}
              <div className="pb-2 pt-1 pb-safe">
                <BottomNav active={activeTab} onChange={setActiveTab} />
              </div>
            </div>
          </PhoneShell>
        </motion.div>
      </div>
    </MotionConfig>
  );
}


/* =================== Versión MOBILE EMBED (no interfiere con scroll) =================== */
export function SocialPhoneMobile() {
  const prefersReduced = useReducedMotion();
  const motionTransition = prefersReduced ? { duration: 0.001 } : { duration: UI_BASE, ease: UI_EASE };
  const theme = usePageTheme();

  const user = useMemo(() => ({ handle: "leon_gto", avatar: img4x5("avatar-leon_gto-face", 128, 128), location: "León, Gto" }), []);
  const stories = useMemo(() => ([
    { name: "Tú", url: img4x5("story-you-face", 160, 160), isYou: true },
    { name: "Ana", url: img4x5("story-ana-face", 160, 160) },
    { name: "Carlos", url: img4x5("story-carlos-face", 160, 160) },
    { name: "Sofi", url: img4x5("story-sofi-face", 160, 160) },
    { name: "Marco", url: img4x5("story-marco-face", 160, 160) },
  ]), []);

  // Imágenes para posts (en móvil el contenedor crece con el contenido; nada de overflow interno)
  const post1Images = useMemo(() => [src4x5("foro-leon-1"), src4x5("foro-leon-2"), src4x5("foro-leon-3")].map((o) => o.src), []);
  const post2Images = useMemo(() => [src4x5("centro-leon-1"), src4x5("centro-leon-2")].map((o) => o.src), []);

  const [activeTab, setActiveTab] = useState('home');

  return (
    <MotionConfig transition={motionTransition}>
      {/* No mockup-phone, sin contenedores que capten scroll. */}
      <section className="mx-auto w-full max-w-[560px] touch-pan-y" style={{ touchAction: 'pan-y' }} data-theme={theme}>
        {/* Top bar sticky (no fixed) para no bloquear el scroll del documento */}
        <header className="sticky top-0 z-20 backdrop-blur bg-base-100/80 border-b border-base-300/60 dark:border-white/10">
          <div className="px-4 py-2 flex items-center justify-between">
            <IconBtn aria-label="Cámara"><Camera className="h-5 w-5" /></IconBtn>
            <div className="text-[14px] font-extrabold tracking-tight">
              <span className="bg-gradient-to-r from-pink-500 via-fuchsia-500 to-amber-400 bg-clip-text text-transparent">Foro León</span>
            </div>
            <IconBtn aria-label="Enviar"><Send className="h-5 w-5" /></IconBtn>
          </div>
        </header>

        {/* Contenido fluido: usa el scroll de la página */}
        <div className="px-4 space-y-4">
          {/* Historias: carrusel horizontal; no bloquea scroll vertical gracias a touch-action */}
          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory pr-1" style={{ touchAction: 'pan-y' }}>
            {stories.map((s) => <Story key={s.name} {...s} />)}
          </div>

          {/* Posts */}
          <Post user={user} images={post1Images} caption="Atardecer en el Arco de la Calzada. #ForoLeón" initialLikes={1284} />
          <Post user={{ handle: "catedral_leon", avatar: img4x5("avatar-catedral-face", 128, 128), location: "Centro, León" }} images={post2Images} caption="Arquitectura que inspira. #León #Centro" initialLikes={847} time="Hace 4 h" />
        </div>

        {/* Bottom nav sticky — centrada y sin impedir scroll; respeta safe-area */}
        <footer className="sticky bottom-0 z-20 px-4 pt-1 pb-safe bg-gradient-to-t from-base-100/90 to-base-100/40 backdrop-blur">
          <BottomNav active={activeTab} onChange={setActiveTab} />
        </footer>
      </section>
    </MotionConfig>
  );
}
