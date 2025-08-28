import React, { useState, useRef, useLayoutEffect, useEffect, useMemo } from "react";
import { motion, AnimatePresence, MotionConfig, useReducedMotion } from "framer-motion";
import {
  Camera, Send, Heart, MessageCircle, Bookmark, MoreHorizontal,
  Home, Search, PlusSquare, User, MapPin, ChevronLeft, ChevronRight, RotateCcw
} from "lucide-react";

/* =================== Config =================== */
const UI_DUR  = 5;                 // TODA animación de UI por defecto dura 5s
const UI_EASE = "easeInOut";
const LOOP_DEMO = true;            // repetir la escena automáticamente
const LOOP_PAUSE_MS = 1600;        // pausa entre repeticiones

/* ===== Imágenes FUNCIONALES y determinísticas (4:5) ===== */
const img4x5 = (seed, w = 1200, h = 1500) =>
  `https://picsum.photos/seed/${encodeURIComponent(seed)}/${w}/${h}`;

/* ========== Estilos globales (gutter + scrollbar + limpieza) ========== */
const GlobalFix = () => (
  <style>{`
    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
    .no-scrollbar::-webkit-scrollbar { display: none; }
    .scroll-sym { scrollbar-gutter: stable both-edges; overscroll-behavior: contain; }
    .px-safe { padding-left: max(12px, env(safe-area-inset-left)); padding-right: max(12px, env(safe-area-inset-right)); }
    .mockup-phone .mockup-phone-display { padding: 0 !important; background: transparent !important; }
  `}</style>
);

/* ========== Autoplay al entrar a viewport ========== */
function useAutoplayTrigger({ threshold = 0.45 } = {}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setVisible(true)),
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return { containerRef: ref, visible };
}

/* ========== Shell DaisyUI con CLIPPING exacto ========== */
function PhoneShell({ children, widthClass = "w-[324px]", displayH = 560, borderClass = "" }) {
  const displayRef = useRef(null);
  const [maskR, setMaskR] = useState(null);

  useLayoutEffect(() => {
    const el = displayRef.current;
    if (!el) return;
    let p = el, r = 0;
    while (p && r === 0) { const cs = getComputedStyle(p); r = parseFloat(cs.borderTopLeftRadius) || 0; p = p.parentElement; }
    setMaskR(r ? Math.max(0, r - 3) : 26); // micro-ajuste anti-halo
  }, []);

  return (
    <div className={`mockup-phone ${borderClass} ${widthClass}`}>
      <div className="mockup-phone-camera" />
      <div className="mockup-phone-display" ref={displayRef}>
        <div className="relative w-full overflow-hidden" style={{ height: displayH, borderRadius: maskR ? `${maskR}px` : undefined }}>
          {/* wallpaper sutil */}
          <img alt="" aria-hidden src={img4x5("wallpaper-glow", 1200, 1500)} className="absolute inset-0 h-full w-full object-cover opacity-[.07]" />
          <div className="absolute inset-0 bg-base-100/95" />
          <div className="relative z-10 h-full">{children}</div>
        </div>
      </div>
    </div>
  );
}

/* =================== HUD =================== */
function Toast({ children }) {
  return (
    <motion.div
      initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
      exit={{ y: -12, opacity: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className="pointer-events-none absolute left-1/2 top-9 z-50 -translate-x-1/2 rounded-full bg-base-100/95 px-3 py-1.5 text-xs shadow-xl ring-1 ring-base-300/70 dark:ring-white/10"
    >
      {children}
    </motion.div>
  );
}
function Hint({ children }) {
  return (
    <motion.div
      initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
      exit={{ y: 12, opacity: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      className="pointer-events-none absolute bottom-16 left-1/2 z-50 -translate-x-1/2 rounded-full bg-base-100/90 px-3 py-1 text-[11px] shadow ring-1 ring-base-300/60 dark:ring-white/10"
    >
      {children}
    </motion.div>
  );
}

/* ===== “Dedo” con ripple + path keyframes (más real) ===== */
function Finger({ show, path, tapSignal = 0 }) {
  // path: {x:[%...], y:[%...], dur}
  const [ripples, setRipples] = useState([]);
  useEffect(() => {
    if (!show) return;
    const id = Date.now(); setRipples((r) => [...r, id]);
    const t = setTimeout(() => setRipples((r) => r.filter((k) => k !== id)), 600);
    return () => clearTimeout(t);
  }, [tapSignal, show]);
  return (
    <motion.div
      className="pointer-events-none absolute z-50"
      initial={false}
      animate={{
        left: path ? path.x.map((v) => `${v}%`) : ["50%"],
        top:  path ? path.y.map((v) => `${v}%`) : ["50%"],
        opacity: show ? 1 : 0, scale: show ? 1 : 0.9
      }}
      transition={{ duration: path?.dur ?? 0.5, ease: "easeInOut" }}
      style={{ width: 0, height: 0 }}
    >
      <div className="relative h-8 w-8 -translate-x-1/2 -translate-y-1/2">
        <div className="h-8 w-8 rounded-full bg-white/95 ring-2 ring-primary/80 shadow-xl" />
        {ripples.map((k) => (
          <motion.span
            key={k}
            className="pointer-events-none absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary/60"
            initial={{ scale: 0.6, opacity: 0.8 }}
            animate={{ scale: 1.7, opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        ))}
      </div>
    </motion.div>
  );
}

/* =================== Story =================== */
function Story({ name, url }) {
  return (
    <div className="flex w-[58px] flex-col items-center gap-1">
      <div className="rounded-full p-[2px] bg-gradient-to-tr from-pink-500 via-fuchsia-500 to-amber-400">
        <div className="rounded-full p-[2px] bg-white dark:bg-neutral-900">
          <img src={url} alt={`Historia de ${name}`} className="h-10 w-10 rounded-full object-cover" />
        </div>
      </div>
      <span className="max-w-12 truncate text-[10px]">{name}</span>
    </div>
  );
}

/* =================== Carrusel =================== */
function MediaCarousel({ images = [], advanceSignal = 0 }) {
  const [[index, dir], setIndex] = useState([0, 0]);
  const prev = useRef(advanceSignal);
  const paginate = (d) => setIndex(([i]) => [(i + d + images.length) % images.length, d]);

  useEffect(() => { if (advanceSignal !== prev.current) { prev.current = advanceSignal; paginate(1); } }, [advanceSignal]); // eslint-disable-line

  return (
    <div className="relative">
      <div className="aspect-[4/5] w-full overflow-hidden bg-base-200">
        <AnimatePresence initial={false} custom={dir}>
          <motion.img
            key={index}
            src={images[index]}
            alt=""
            className="h-full w-full object-cover"
            custom={dir}
            initial={{ x: dir >= 0 ? 80 : -80, opacity: 0.5 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: dir >= 0 ? -80 : 80, opacity: 0 }}
            transition={{ type: "spring", stiffness: 240, damping: 26 }}
          />
        </AnimatePresence>
      </div>
      {images.length > 1 && (
        <>
          <button aria-label="Anterior" onClick={() => paginate(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/30 p-1 text-white">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button aria-label="Siguiente" onClick={() => paginate(1)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/30 p-1 text-white">
            <ChevronRight className="h-5 w-5" />
          </button>
          <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1">
            {images.map((_, i) => <span key={i} className={`h-1.5 w-1.5 rounded-full ${i === index ? "bg-white" : "bg-white/50"}`} />)}
          </div>
          <div className="absolute right-2 top-2 rounded-full bg-black/40 px-2 py-0.5 text-[11px] font-medium text-white">
            {index + 1}/{images.length}
          </div>
        </>
      )}
    </div>
  );
}

/* =================== Post =================== */
function Post({
  user,
  images = [],
  caption,
  time = "Hace 2 h",
  initialLikes = 128,
  demoLikeSignal = 0,
  demoSaveSignal = 0,
  demoAdvanceSignal = 0,
}) {
  const [liked, setLiked]   = useState(false);
  const [saved, setSaved]   = useState(false);
  const [likes, setLikes]   = useState(initialLikes);
  const [burst, setBurst]   = useState(false);
  const lastTap             = useRef(0);
  const prevLike            = useRef(demoLikeSignal);
  const prevSave            = useRef(demoSaveSignal);

  useEffect(() => {
    if (demoLikeSignal !== prevLike.current) {
      prevLike.current = demoLikeSignal;
      if (!liked) { setLiked(true); setLikes(c => c + 1); }
      setBurst(true);
      const t = setTimeout(() => setBurst(false), 650);
      return () => clearTimeout(t);
    }
  }, [demoLikeSignal, liked]);

  useEffect(() => {
    if (demoSaveSignal !== prevSave.current) {
      prevSave.current = demoSaveSignal;
      setSaved(v => !v);
    }
  }, [demoSaveSignal]);

  const toggleLike = () => {
    setLiked(v => { const nv = !v; setLikes(c => (nv ? c + 1 : c - 1)); return nv; });
  };

  const onMediaTap = () => {
    const now = performance.now();
    if (now - lastTap.current < 320) {
      if (!liked) toggleLike();
      setBurst(true);
      setTimeout(() => setBurst(false), 650);
    }
    lastTap.current = now;
  };

  return (
    <div className="overflow-hidden rounded-xl bg-base-100 shadow-sm ring-1 ring-base-300/60 dark:ring-white/10">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2">
        <div className="flex items-center gap-2">
          <img src={user.avatar} alt={`Avatar de ${user.handle}`} className="h-7 w-7 rounded-full object-cover" />
          <div className="leading-tight">
            <div className="text-xs font-semibold">{user.handle}</div>
            <div className="flex items-center gap-1 text-[10px] text-base-content/60">
              <MapPin className="h-3.5 w-3.5" aria-hidden /> {user.location}
            </div>
          </div>
        </div>
        <MoreHorizontal className="h-5 w-5 opacity-70" aria-hidden />
      </div>

      {/* Media */}
      <div className="relative select-none overflow-hidden" onPointerDown={onMediaTap}>
        <MediaCarousel images={images} advanceSignal={demoAdvanceSignal} />
        <AnimatePresence>
          {burst && (
            <motion.div
              key="heart-burst"
              className="pointer-events-none absolute inset-0 grid place-items-center"
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1.12, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ type: "spring", stiffness: 240, damping: 18 }}
            >
              <Heart className="h-20 w-20 fill-white text-white drop-shadow-[0_8px_18px_rgba(0,0,0,0.35)]" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between px-2.5 py-2">
        <div className="flex items-center gap-1.5">
          <button className={`btn btn-ghost btn-xs px-1 ${liked ? "text-rose-500" : ""}`} onClick={toggleLike} aria-pressed={liked}>
            <Heart className={`h-6 w-6 ${liked ? "fill-current" : ""}`} />
          </button>
          <button className="btn btn-ghost btn-xs px-1"><MessageCircle className="h-6 w-6" /></button>
          <button className="btn btn-ghost btn-xs px-1"><Send className="h-6 w-6" /></button>
        </div>
        <button className={`btn btn-ghost btn-xs px-1 ${saved ? "text-yellow-500" : ""}`} onClick={() => setSaved(v => !v)} aria-pressed={saved}>
          <Bookmark className={`h-6 w-6 ${saved ? "fill-current" : ""}`} />
        </button>
      </div>

      {/* Meta */}
      <div className="px-3 pb-3 text-[12px]">
        <motion.div key={likes} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "tween", duration: UI_DUR, ease: UI_EASE }} className="font-semibold">
          {likes.toLocaleString("es-MX")} Me gusta
        </motion.div>
        <div className="mt-1">
          <span className="font-semibold">{user.handle}</span>{" "}
          <span>{caption}</span>
        </div>
        <div className="mt-1 text-[10px] uppercase text-base-content/50">{time}</div>
      </div>
    </div>
  );
}

/* ========== Director: guion declarativo con async/await (más pulido) ========== */
function useDirector(api) {
  const timers = useRef([]);
  const running = useRef(false);

  const sleep = (ms) => new Promise((res) => timers.current.push(setTimeout(res, ms)));
  const doSoon = (fn, ms = 0) => timers.current.push(setTimeout(fn, ms));

  const clearAll = () => { timers.current.forEach(clearTimeout); timers.current = []; running.current = false; };

  const play = async () => {
    if (running.current) return;
    running.current = true;

    const {
      setHint, setToast, setFinger, fingerTap,
      like1, save1, adv1, like2,
      feedEl
    } = api;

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
    if (feedEl?.current) {
      feedEl.current.scrollTo({ top: feedEl.current.scrollTop + 430, behavior: "smooth" });
    }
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

/* =================== App Social (AUTOPLAY + súper pulido) =================== */
export default function SocialPhone() {
  const prefersReduced = useReducedMotion();

  const user = useMemo(() => ({
    handle: "leon_gto",
    avatar: img4x5("avatar-leon_gto-face", 128, 128),
    location: "León, Gto",
  }), []);

  const post1Images = useMemo(() => [ img4x5("foro-leon-1"), img4x5("foro-leon-2"), img4x5("foro-leon-3") ], []);
  const post2Images = useMemo(() => [ img4x5("centro-leon-1"), img4x5("centro-leon-2") ], []);

  // Pre-carga (con decode cuando esté disponible)
  useEffect(() => {
    const all = [...post1Images, ...post2Images, img4x5("wallpaper-glow", 1200, 1500)];
    all.forEach((src) => { const i = new Image(); i.src = src; if (i.decode) i.decode().catch(() => {}); });
  }, [post1Images, post2Images]);

  // Señales de demo
  const [sLike1, setLike1] = useState(0);
  const [sSave1, setSave1] = useState(0);
  const [sAdv1,  setAdv1 ] = useState(0);
  const [sLike2, setLike2] = useState(0);

  const [toast, setToast] = useState(null);
  const [hint,  setHint ] = useState(null);
  const [finger, setFinger] = useState({ show: false, path: { x:[50], y:[50], dur:.5 }, tap: 0 });

  const fingerTap = () => setFinger((f) => ({ ...f, tap: f.tap + 1 }));

  const feedRef = useRef(null);
  const phoneRef = useRef(null);

  const { containerRef, visible } = useAutoplayTrigger({ threshold: 0.45 });

  // Director (guion)
  const director = useDirector({
    setHint, setToast, setFinger, fingerTap,
    like1: () => setLike1((n) => n + 1),
    save1: () => setSave1((n) => n + 1),
    adv1:  () => setAdv1((n) => n + 1),
    like2: () => setLike2((n) => n + 1),
    feedEl: feedRef
  });

  // Reset para cada toma
  const resetScene = () => {
    setToast(null); setHint(null);
    setFinger({ show: false, path: { x:[50], y:[50], dur:.5 }, tap: 0 });
    setLike1(0); setSave1(0); setAdv1(0); setLike2(0);
    feedRef.current?.scrollTo({ top: 0, behavior: "auto" });
  };

  // Autoplay al entrar a viewport
  useEffect(() => {
    if (!visible || prefersReduced) return;
    resetScene();
    director.play();
  }, [visible, prefersReduced]); // eslint-disable-line

  // Loop automático
  useEffect(() => {
    if (!visible || prefersReduced || !LOOP_DEMO) return;
    const TOTAL = 7600 + LOOP_PAUSE_MS;
    const id = setInterval(() => { resetScene(); director.play(); }, TOTAL);
    return () => clearInterval(id);
  }, [visible, prefersReduced]); // eslint-disable-line

  // Centrar el mockup al verse
  useEffect(() => { if (visible) phoneRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }); }, [visible]);

  const stories = [
    { name: "Tú",    url: img4x5("story-you-face", 160, 160) },
    { name: "Ana",   url: img4x5("story-ana-face", 160, 160) },
    { name: "Carlos",url: img4x5("story-carlos-face", 160, 160) },
    { name: "Sofi",  url: img4x5("story-sofi-face", 160, 160) },
  ];

  return (
    <MotionConfig transition={{ duration: UI_DUR, ease: UI_EASE }}>
      <GlobalFix />
      <div ref={containerRef} className="grid place-items-center">
        <motion.div ref={phoneRef} initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
          <PhoneShell widthClass="w-[324px]" displayH={560} borderClass="border-primary">
            {/* HUD cinematográfico */}
            <AnimatePresence>{toast && <Toast>{toast}</Toast>}</AnimatePresence>
            <AnimatePresence>{hint && <Hint>{hint}</Hint>}</AnimatePresence>
            <Finger show={finger.show} path={finger.path} tapSignal={finger.tap} />

            {/* Repetir manual */}
            <button onClick={() => { director.stop(); resetScene(); director.play(); }}
              className="btn btn-ghost btn-xs absolute right-2 top-2 z-50" aria-label="Repetir demo" title="Repetir demo">
              <RotateCcw className="h-4 w-4" />
            </button>

            {/* Layout interno */}
            <div className="px-safe grid h-full grid-rows-[auto,1fr,auto] min-h-0">
              {/* Top bar */}
              <div className="flex items-center justify-between pt-2 pb-2">
                <button className="btn btn-ghost btn-xs px-1" aria-label="Cámara"><Camera className="h-5 w-5" /></button>
                <div className="text-[13px] font-extrabold tracking-tight">
                  <span className="bg-gradient-to-r from-pink-500 via-fuchsia-500 to-amber-400 bg-clip-text text-transparent">Foro León</span>
                </div>
                <button className="btn btn-ghost btn-xs px-1" aria-label="Enviar"><Send className="h-5 w-5" /></button>
              </div>

              {/* Feed */}
              <div ref={feedRef} className="relative min-h-0 overflow-y-auto no-scrollbar scroll-sym pb-2">
                {/* Fades sutiles para “cine” */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-base-100/95 to-transparent" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-base-100/95 to-transparent" />

                <div className="mb-2 flex items-center gap-3">
                  {stories.map((s) => <Story key={s.name} {...s} />)}
                </div>

                <div className="space-y-3">
                  <Post
                    user={user}
                    images={post1Images}
                    caption="Atardecer en el Arco de la Calzada. #ForoLeón"
                    initialLikes={1284}
                    demoLikeSignal={sLike1}
                    demoSaveSignal={sSave1}
                    demoAdvanceSignal={sAdv1}
                  />
                  <Post
                    user={{ handle: "catedral_leon", avatar: img4x5("avatar-catedral-face", 128, 128), location: "Centro, León" }}
                    images={post2Images}
                    caption="Arquitectura que inspira. #León #Centro"
                    initialLikes={847}
                    time="Hace 4 h"
                    demoLikeSignal={sLike2}
                  />
                </div>
              </div>

              {/* Bottom nav */}
              <div className="grid grid-cols-5 items-center gap-1 border-t border-base-300/60 py-2 dark:border-white/10">
                <button className="btn btn-ghost btn-xs relative text-primary" aria-current="page" aria-label="Inicio">
                  <Home className="h-5 w-5" />
                  <span className="absolute -bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-primary" />
                </button>
                <button className="btn btn-ghost btn-xs" aria-label="Buscar"><Search className="h-5 w-5" /></button>
                <button className="btn btn-ghost btn-xs" aria-label="Nuevo"><PlusSquare className="h-5 w-5" /></button>
                <button className="btn btn-ghost btn-xs" aria-label="Perfil"><User className="h-5 w-5" /></button>
                <div />
              </div>
            </div>
          </PhoneShell>
        </motion.div>
      </div>
    </MotionConfig>
  );
}
