// demosocial_animado.tsx — UI mejorada con animaciones y mockups completos (TODO dentro del teléfono)
// Correcciones clave (evitan error de render):
// - Se usa useTransform para animar la "pill" de navegación con `left` en % (en lugar de xSpring.to).
// - Importa correctamente { motion, AnimatePresence, useMotionValue, useSpring, useTransform } de framer-motion.

import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  Camera,
  MessageCircleMore,
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  PlusSquare,
  Search as SearchIcon,
  Search,
  Home,
  User,
  ChevronLeft,
  MoreHorizontal,
  Settings,
  ChevronRight,
  Play,
  Phone,
  Video,
  Info,
  Send,
  X,
  Sun,
  Moon,
  Sparkles,
} from "lucide-react";

// Datos externos (mismo folder)
import {
  BRAND,
  STOCK,
  storiesSeed as STORIES_SEED,
  postsSeed as POSTS_SEED,
  chatsSeed as CHATS_SEED,
  NAME_POOL,
  PROFILE_DEFAULT,
} from "./demosocial.data.js";

// ==================== Tipos ====================
export type Comment = {
  id: string;
  author: string;
  content: string;
  timeISO: string;
  likes?: number;
  liked?: boolean;
};

export type Post = {
  id: string;
  author: string;
  avatar?: string;
  imageUrl?: string; // legacy
  imageUrls?: string[]; // multi
  caption: string;
  likes: number;
  liked?: boolean;
  saved?: boolean;
  timeISO: string;
  comments?: Comment[];
  isReel?: boolean;
};

export type Story = {
  id: string;
  author: string;
  avatar: string;
  imageUrl: string;
  seen?: boolean;
};

export type ChatMessage = { id: string; from: "yo" | "ellos"; text: string; timeISO: string };
export type Chat = { id: string; name: string; avatar: string; messages: ChatMessage[]; unread?: number };

// ==================== Utils ====================
const LS_PREFIX = "ds_";
const LS_POSTS = `${LS_PREFIX}posts_v1`;
const LS_TAB = `${LS_PREFIX}tab_v1`;
const LS_SEEN_STORIES = `${LS_PREFIX}seen_stories_v1`;
const LS_DRAFT_CAPTION = `${LS_PREFIX}draft_caption_v1`;
const LS_EDITOR = `${LS_PREFIX}editor_v1`;
const LS_THEME = `${LS_PREFIX}theme_v1`;
const LS_CHATS = `${LS_PREFIX}chats_v1`;
const LS_PROFILE = `${LS_PREFIX}profile_v1`;
const LS_QS = `${LS_PREFIX}quicksettings_v1`;

const vibrate = (ms: number) => (navigator.vibrate ? navigator.vibrate(ms) : undefined);

function timeAgo(iso: string) {
  const d = new Date(iso);
  const diff = (Date.now() - d.getTime()) / 1000;
  if (diff < 45) return "ahora";
  if (diff < 90) return "hace 1 min";
  const m = Math.floor(diff / 60);
  if (m < 60) return `hace ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `hace ${h} h`;
  const day = Math.floor(h / 24);
  if (day < 30) return `hace ${day} d`;
  const mo = Math.floor(day / 30);
  if (mo < 12) return `hace ${mo} mes`;
  const yr = Math.floor(mo / 12);
  return `hace ${yr} año${yr > 1 ? "s" : ""}`;
}

function nowHHMM() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

function rand<T>(arr: T[]) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// ==================== Principal ====================
export default function DemosocialAnimado() {
  type Tab = "home" | "search" | "new" | "reels" | "profile";
  const tabs: Tab[] = ["home", "search", "new", "reels", "profile"];
  const [tab, setTab] = useState<Tab>(() => (localStorage.getItem(LS_TAB) as Tab) || "home");
  useEffect(() => localStorage.setItem(LS_TAB, tab), [tab]);

  // Tema
  const [theme, setTheme] = useState<string>(() => localStorage.getItem(LS_THEME) || "light");
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(LS_THEME, theme);
  }, [theme]);

  // Quick settings
  const [qs, setQs] = useState<{ blur: boolean }>(() => {
    try { return JSON.parse(localStorage.getItem(LS_QS) || ""); } catch { return { blur: true }; }
  });
  useEffect(() => localStorage.setItem(LS_QS, JSON.stringify(qs)), [qs]);

  // Hora para status bar
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((x) => x + 1), 30_000);
    return () => clearInterval(id);
  }, []);

  // Online/offline
  const [online, setOnline] = useState<boolean>(typeof navigator !== "undefined" ? navigator.onLine : true);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  // Notificaciones simples
  const [notifOpen, setNotifOpen] = useState(false);
  const [toasts, setToasts] = useState<string[]>([]);
  const [lastToast, setLastToast] = useState("");
  const pushToast = (t: string) => {
    const id = `${Date.now()}`;
    setToasts((prev) => [...prev, `${id}|${t}`]);
    setLastToast(t);
    setTimeout(() => setToasts((prev) => prev.filter((x) => !x.startsWith(id))), 2500);
  };

  // Historias
  const [seenStories, setSeenStories] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem(LS_SEEN_STORIES) || "{}");
    } catch {
      return {};
    }
  });
  useEffect(() => localStorage.setItem(LS_SEEN_STORIES, JSON.stringify(seenStories)), [seenStories]);

  // Posts
  const [posts, setPosts] = useState<Post[]>(() => {
    try {
      const raw = localStorage.getItem(LS_POSTS);
      if (raw) return JSON.parse(raw);
    } catch {}
    return POSTS_SEED as unknown as Post[];
  });
  useEffect(() => localStorage.setItem(LS_POSTS, JSON.stringify(posts)), [posts]);

  // Perfil
  const [profile, setProfile] = useState<{ name: string; bio: string; avatar?: string }>(() => {
    try {
      const raw = localStorage.getItem(LS_PROFILE);
      if (raw) return JSON.parse(raw);
    } catch {}
    return PROFILE_DEFAULT;
  });
  useEffect(() => localStorage.setItem(LS_PROFILE, JSON.stringify(profile)), [profile]);

  // Carga simulada inicial
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const id = setTimeout(() => setLoading(false), 650);
    return () => clearTimeout(id);
  }, []);

  // Composer (tab Nuevo) — editor avanzado
  type Editor = { aspect: "1:1" | "16:9"; zoom: number; bright: number; sat: number };
  const [editor, setEditor] = useState<Editor>(() => {
    try {
      return JSON.parse(localStorage.getItem(LS_EDITOR) || "");
    } catch {}
    return { aspect: "1:1", zoom: 1, bright: 100, sat: 100 };
  });
  useEffect(() => localStorage.setItem(LS_EDITOR, JSON.stringify(editor)), [editor]);

  const [draftCaption, setDraftCaption] = useState<string>(() => localStorage.getItem(LS_DRAFT_CAPTION) || "");
  const [draftImage, setDraftImage] = useState<string | null>(null);
  useEffect(() => localStorage.setItem(LS_DRAFT_CAPTION, draftCaption), [draftCaption]);

  // Stories viewer
  const [viewer, setViewer] = useState<{ open: boolean; idx: number }>(() => ({ open: false, idx: 0 }));
  const allStories = STORIES_SEED as unknown as Story[];

  // Explore
  const explore = useMemo(() => STOCK.squares.concat(STOCK.verticals, STOCK.squares), []);
  const [lightbox, setLightbox] = useState<string | null>(null);

  // Mensajería
  const [chatOpen, setChatOpen] = useState(false);
  const [chats, setChats] = useState<Chat[]>(() => {
    try {
      const raw = localStorage.getItem(LS_CHATS);
      if (raw) return JSON.parse(raw);
    } catch {}
    return CHATS_SEED as unknown as Chat[];
  });
  useEffect(() => localStorage.setItem(LS_CHATS, JSON.stringify(chats)), [chats]);

  // Pull-to-refresh e infinite scroll
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [pull, setPull] = useState(0);
  const pulling = useRef(false);
  const startY = useRef(0);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const onTouchStart = (e: TouchEvent) => {
      if (el.scrollTop <= 0) {
        pulling.current = true;
        startY.current = e.touches[0].clientY;
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!pulling.current) return;
      const dy = e.touches[0].clientY - startY.current;
      if (dy > 0) {
        e.preventDefault();
        setPull(Math.min(120, dy * 0.6));
      }
    };
    const onTouchEnd = () => {
      if (!pulling.current) return;
      pulling.current = false;
      const doRefresh = pull > 60;
      setPull(0);
      if (doRefresh) {
        setTimeout(() => setPosts((prev) => [genPost(), ...prev]), 450);
        pushToast("Actualizado");
      }
    };
    el.addEventListener("touchstart", onTouchStart as any, { passive: false } as any);
    el.addEventListener("touchmove", onTouchMove as any, { passive: false } as any);
    el.addEventListener("touchend", onTouchEnd as any);
    return () => {
      el.removeEventListener("touchstart", onTouchStart as any);
      el.removeEventListener("touchmove", onTouchMove as any);
      el.removeEventListener("touchend", onTouchEnd as any);
    };
  }, [pull]);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) setPosts((prev) => [...prev, genPost()]);
        });
      },
      { root: contentRef.current, threshold: 1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const genPost = (): Post => {
    const name: string = rand<string>(NAME_POOL as string[]);
    const avatar: string = rand<string>(STOCK.avatars as string[]);
    const imgs: string[] = [
      rand<string>(STOCK.squares as string[]),
      rand<string>(STOCK.squares as string[]),
      rand<string>(STOCK.squares as string[]),
    ];
    return {
      id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      author: name,
      avatar,
      imageUrls: imgs.slice(0, Math.random() > 0.5 ? 2 : 1),
      caption: "Nuevo post auto 📸",
      likes: Math.floor(Math.random() * 80),
      timeISO: new Date().toISOString(),
      comments: [],
    };
  };

  // Perfil: mis posts derivados
  const myPosts = posts.filter((p) => (profile.name === "Tú" ? p.author === "Tú" : p.author === profile.name));

  // Estado de overlays adicionales
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);

  // Nav pill animation (usar left % con useTransform)
  const idx = tabs.indexOf(tab);
  const x = useMotionValue(0);
  const xSpring = useSpring(x, { stiffness: 400, damping: 36, mass: 0.6 });
  const left = useTransform(xSpring, (v)=> `${v}%`);
  useEffect(() => { x.set(idx * 20); }, [idx]); // 20% por paso

  return (
    <div className="w-full min-h-screen grid place-items-center bg-base-200 p-4 rounded-xl">
      <PhoneFrame>
        {/* Status Bar */}
        <div className="h-6 px-3 flex items-center justify-between text-xs text-base-content/70 bg-base-100/70 rounded-t-2xl" style={{ backdropFilter: qs.blur ? "blur(6px)" : "none" }}>
          <div>{nowHHMM()}</div>
          <div className="flex items-center gap-2">
            {!online && <span className="text-warning">●</span>}
            <div className="flex gap-[2px] items-end">
              <span className="w-0.5 h-1.5 bg-base-content/70 rounded-sm" />
              <span className="w-0.5 h-2 bg-base-content/70 rounded-sm" />
              <span className="w-0.5 h-2.5 bg-base-content/70 rounded-sm" />
              <span className="w-0.5 h-3 bg-base-content/70 rounded-sm" />
            </div>
            <div className="w-3 h-2 border border-base-content/70 rounded-sm relative">
              <div className="absolute right-[-3px] top-[2px] w-[2px] h-[6px] bg-base-content/70 rounded-sm" />
              <div className="h-full bg-base-content/70" style={{ width: "60%" }} />
            </div>
          </div>
        </div>

        {/* Top bar */}
        <div className="sticky top-0 z-30 h-12 px-3 flex items-center justify-between bg-base-100/80 border-b border-base-300/60" style={{ backdropFilter: qs.blur ? "blur(8px)" : "none" }}>
          <div className="flex items-center gap-2">
            <button className="btn btn-ghost btn-sm" onClick={() => setCameraOpen(true)} aria-label="Abrir cámara">
              <Camera className="w-5 h-5" />
            </button>
            <h1 className="font-semibold text-lg tracking-tight mx-auto flex items-center gap-1">
              Foro León <Sparkles className="w-4 h-4 text-primary" />
            </h1>
          </div>
          <div className="flex items-center gap-1">
            <button className="btn btn-ghost btn-sm" onClick={() => setNotifOpen((s) => !s)} aria-label="Likes / Notificaciones">
              <Heart className="w-5 h-5" />
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => setChatOpen(true)} aria-label="Mensajes">
              <MessageCircleMore className="w-5 h-5" />
            </button>
            <button className="btn btn-ghost btn-sm" onClick={() => setSettingsOpen(true)} aria-label="Ajustes">
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Notificaciones (demo) */}
        <AnimatePresence initial={false}>
          {notifOpen && (
            <motion.div
              key="notif"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden bg-base-100 border-b border-base-300/70 text-sm"
            >
              <div className="px-3 py-2">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium">Notificaciones</span>
                  <button className="btn btn-ghost btn-xs" onClick={() => setNotifOpen(false)}>Cerrar</button>
                </div>
                <ul className="space-y-1">
                  <li>Fox Dev indicó que le gusta tu publicación.</li>
                  <li>Rocket Team comentó: "¡Brutal!"</li>
                  <li>Javi empezó a seguirte.</li>
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pull to refresh indicator */}
        <motion.div
          initial={false}
          animate={{ height: pull > 0 ? (pull > 60 ? 24 : 16) : 0, opacity: pull > 0 ? 1 : 0 }}
          className="text-center text-xs overflow-hidden text-base-content/70"
        >
          <div className="py-1">{pull > 60 ? "Suelta para refrescar" : "Desliza hacia abajo…"}</div>
        </motion.div>

        {/* Content */}
        <div ref={contentRef} className="flex-1 overflow-y-auto bg-base-100 phone-scroll">
          <AnimatePresence mode="wait">
            {tab === "home" && (
              <motion.div
                key="home"
                initial={{ x: 30, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -30, opacity: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              >
                {loading ? (
                  <HomeSkeleton />
                ) : (
                  <HomeTab
                    posts={posts}
                    onPostsChange={setPosts}
                    allStories={allStories}
                    seenStories={seenStories}
                    setSeenStories={setSeenStories}
                    viewer={viewer}
                    setViewer={setViewer}
                    onToast={pushToast}
                  />
                )}
              </motion.div>
            )}

            {tab === "search" && (
              <motion.div key="search" initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -30, opacity: 0 }} transition={{ type: "spring", stiffness: 300, damping: 30 }}>
                <SearchTab grid={explore} onOpen={(src) => setLightbox(src)} />
              </motion.div>
            )}

            {tab === "new" && (
              <motion.div key="new" initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -30, opacity: 0 }} transition={{ type: "spring", stiffness: 300, damping: 30 }}>
                <NewPostTab
                  draftCaption={draftCaption}
                  setDraftCaption={setDraftCaption}
                  draftImage={draftImage}
                  setDraftImage={setDraftImage}
                  editor={editor}
                  setEditor={setEditor}
                  onPublish={(p) => {
                    setPosts((prev) => [p, ...prev]);
                    setDraftCaption("");
                    setDraftImage(null);
                    setTab("home");
                    pushToast("Publicación enviada");
                  }}
                />
              </motion.div>
            )}

            {tab === "reels" && (
              <motion.div key="reels" initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -30, opacity: 0 }} transition={{ type: "spring", stiffness: 300, damping: 30 }}>
                <ReelsTab images={STOCK.verticals} />
              </motion.div>
            )}

            {tab === "profile" && (
              <motion.div key="profile" initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -30, opacity: 0 }} transition={{ type: "spring", stiffness: 300, damping: 30 }}>
                <ProfileTab myPosts={myPosts} totalPosts={posts.length} saved={posts.filter((p) => p.saved)} profile={profile} setProfile={setProfile} onAvatarChange={(url)=>{
                  setProfile(prev=>({...prev, avatar:url}));
                  pushToast("Avatar actualizado");
                }}/>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Infinite scroll sentinel */}
          <div ref={sentinelRef} className="h-10" />
        </div>

        {/* Bottom nav + PILL (todo dentro del teléfono) */}
        <nav className="relative sticky bottom-0 z-30 h-14 grid grid-cols-5 items-center bg-base-100/85 border-t border-base-300/60 pb-[env(safe-area-inset-bottom)]" style={{ backdropFilter: qs.blur ? "blur(8px)" : "none" }}>
          {/* Píldora animada (20% width) */}
          <motion.div className="absolute top-[15%] bottom-[15%] left-0 w-1/5" style={{ left }}>
            <div className="h-full rounded-xl bg-base-300/40 mx-1" />
          </motion.div>
          <NavBtn active={tab === "home"} onClick={() => setTab("home")} label="Inicio">
            <Home className="w-6 h-6" />
          </NavBtn>
          <NavBtn active={tab === "search"} onClick={() => setTab("search")} label="Buscar">
            <Search className="w-6 h-6" />
          </NavBtn>
          <NavBtn active={tab === "new"} onClick={() => setTab("new")} label="Nuevo">
            <PlusSquare className="w-6 h-6" />
          </NavBtn>
          <NavBtn active={tab === "reels"} onClick={() => setTab("reels")} label="Reels">
            <Play className="w-6 h-6" />
          </NavBtn>
          <NavBtn active={tab === "profile"} onClick={() => setTab("profile")} label="Perfil">
            <User className="w-6 h-6" />
          </NavBtn>
        </nav>

        {/* Toasts + aria-live (DENTRO del teléfono) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-16 flex flex-col items-center gap-2">
          <AnimatePresence>
            {toasts.map((t) => {
              const [id, msg] = t.split("|");
              return (
                <motion.div
                  key={id}
                  initial={{ y: 20, opacity: 0, scale: 0.95 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: 10, opacity: 0, scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 420, damping: 30 }}
                  className="pointer-events-auto alert alert-info shadow-lg py-2 px-3 text-sm"
                >
                  {msg}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {lastToast}
        </div>

        {/* Lightbox explore (DENTRO del teléfono) */}
        <AnimatePresence>
          {lightbox && (
            <motion.div
              key="lb"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/70 grid place-items-center p-4 z-50"
              onClick={() => setLightbox(null)}
            >
              <motion.img
                src={lightbox}
                alt="explore"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.96, opacity: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 24 }}
                className="max-w-full max-h-full rounded-2xl shadow-2xl"
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Drawer de Mensajes (DENTRO del teléfono) */}
        <AnimatePresence>
          {chatOpen && <ChatDrawer chats={chats} setChats={setChats} onClose={() => setChatOpen(false)} />}
        </AnimatePresence>

        {/* Quick Settings dentro del teléfono */}
        <AnimatePresence>
          {settingsOpen && (
            <motion.div
              key="settings"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-50"
            >
              <div className="absolute inset-0 bg-black/40" onClick={() => setSettingsOpen(false)} />
              <motion.div
                initial={{ y: 80, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 40, opacity: 0 }}
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
                className="absolute inset-x-0 bottom-0 bg-base-100 rounded-t-2xl p-4 shadow-2xl border-t border-base-300/70"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mx-auto w-12 h-1.5 rounded-full bg-base-300 mb-3"></div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-medium">Ajustes rápidos</span>
                  <button className="btn btn-ghost btn-xs" onClick={() => setSettingsOpen(false)}>Cerrar</button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button className="btn" onClick={() => setTheme(theme === "light" ? "dark" : "light")}>
                    {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                    {theme === "light" ? "Modo oscuro" : "Modo claro"}
                  </button>
                  <button className={`btn ${qs.blur ? "btn-primary" : ""}`} onClick={() => setQs({ ...qs, blur: !qs.blur })}>
                    Blur UI {qs.blur ? "Activado" : "Desactivado"}
                  </button>
                  <button className="btn btn-outline" onClick={()=>{ setNotifOpen(true); vibrate(10); }}>Probar notificaciones</button>
                  <button className="btn btn-outline" onClick={()=> pushToast("Demostración de toast")}>Probar toast</button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Cámara simulada (seleccionar imagen) */}
        <AnimatePresence>
          {cameraOpen && (
            <CameraMock
              onClose={() => setCameraOpen(false)}
              onPick={(url)=>{
                setDraftImage(url);
                setTab("new");
                setCameraOpen(false);
              }}
            />
          )}
        </AnimatePresence>
      </PhoneFrame>
    </div>
  );
}

// ==================== Subcomponentes ====================
function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full min-h-screen grid place-items-center bg-transparent p-4">
      <style>{`
        /* hide scrollbars for areas inside the phone */
        .phone-screen, .phone-scroll { scrollbar-width: none; -ms-overflow-style: none; }
        .phone-screen::-webkit-scrollbar, .phone-scroll::-webkit-scrollbar { display: none; width: 0; height: 0; }
      `}</style>

      <div className="flex items-start gap-6 max-w-[1100px] w-full px-4">
        {/* Panel izquierdo explicativo (solo en md+) */}
        <div className="hidden md:flex md:flex-col md:gap-4 md:w-1/4 text-sm text-base-content/80">
          <div className="bg-base-100/60 p-3 rounded-lg shadow-sm border border-base-300/50">
            <h3 className="font-medium mb-1">Navegación</h3>
            <p className="text-xs">Usa la barra inferior para cambiar entre Inicio, Buscar, Nuevo, Reels y Perfil. La píldora muestra la pestaña activa.</p>
          </div>
          <div className="bg-base-100/60 p-3 rounded-lg shadow-sm border border-base-300/50">
            <h3 className="font-medium mb-1">Historias</h3>
            <p className="text-xs">Toca una historia para verla. Las no vistas aparecen con un degradado colorido.</p>
          </div>
          <div className="bg-base-100/60 p-3 rounded-lg shadow-sm border border-base-300/50">
            <h3 className="font-medium mb-1">Interacciones</h3>
            <p className="text-xs">Doble tap para dar like con animación; comparte o guarda publicaciones desde las acciones.</p>
          </div>
        </div>

        {/* Phone wrapper (reducido) */}
        <div className="relative mx-auto">
          <div
            className="relative w-[300px] h-[620px] md:w-[330px] md:h-[720px] p-[8px] rounded-[2.4rem]
                       bg-[linear-gradient(135deg,rgba(255,255,255,.6),rgba(0,0,0,.12))]
                       shadow-[0_20px_60px_rgba(0,0,0,.28),inset_0_0_0_1px_rgba(255,255,255,.2)]
                       ring-1 ring-black/10"
          >
            {/* side buttons slightly inward to respect padding */}
            <div className="absolute left-[-5px] top-24 w-[3px] h-10 rounded-full bg-black/20" />
            <div className="absolute left-[-5px] top-44 w-[3px] h-7 rounded-full bg-black/15" />

            {/* screen */}
            <div className="absolute inset-0 rounded-[2rem] overflow-hidden">
              {/* dynamic island */}
              <div className="absolute top-3 inset-x-0 z-30 flex justify-center pointer-events-none">
                <div
                  className="h-6 w-32 rounded-full bg-black/85 border border-white/10
                             shadow-[0_6px_16px_rgba(0,0,0,.35)]"
                />
              </div>

              {/* inner screen glass + subtle inner shadow
                  children go into a padded safe area (phone-screen) to avoid touching rounded corners */}
              <div className="absolute inset-0 rounded-[2rem] bg-base-100 flex flex-col shadow-[inset_0_0_0_1px_rgba(0,0,0,.06)]">
                <div className="h-full w-full p-3 md:p-4 flex flex-col overflow-hidden phone-screen">
                  {children}
                </div>
              </div>

              <div className="pointer-events-none absolute inset-0 rounded-[2rem] bg-gradient-to-b from-white/10 to-transparent" />
            </div>
          </div>
        </div>

        {/* Panel derecho explicativo (solo en md+) */}
        <div className="hidden md:flex md:flex-col md:gap-4 md:w-1/4 text-sm text-base-content/80">
          <div className="bg-base-100/60 p-3 rounded-lg shadow-sm border border-base-300/50">
            <h3 className="font-medium mb-1">Mensajería</h3>
            <p className="text-xs">Accede al drawer de mensajes desde el icono de la esquina superior. Reacciona y envía multimedia.</p>
          </div>
          <div className="bg-base-100/60 p-3 rounded-lg shadow-sm border border-base-300/50">
            <h3 className="font-medium mb-1">Editor</h3>
            <p className="text-xs">En "Nuevo" puedes ajustar aspecto, zoom, brillo y saturación antes de publicar.</p>
          </div>
          <div className="bg-base-100/60 p-3 rounded-lg shadow-sm border border-base-300/50">
            <h3 className="font-medium mb-1">Ajustes rápidos</h3>
            <p className="text-xs">Prueba el modo oscuro y el blur UI desde Ajustes → Ajustes rápidos.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function NavBtn({ active, onClick, label, children }: { active: boolean; onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button
      className={`relative flex flex-col items-center justify-center text-base-content/80 transition-transform ${active ? "scale-[1.05]" : "scale-100"}`}
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
    >
      <motion.div
        animate={{ y: active ? -2 : 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 34 }}
      >
        {children}
      </motion.div>
      <span className={`absolute -bottom-1 w-1.5 h-1.5 rounded-full ${active ? "bg-primary" : "bg-transparent"}`} />
    </button>
  );
}

function BlurImage({ src, alt, className, onClick }: { src: string; alt: string; className?: string; onClick?: () => void }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onLoad={() => setLoaded(true)}
      onClick={onClick}
      className={`${className || ""} ${loaded ? "blur-0 scale-100" : "blur-sm scale-[1.02]"} transition-[filter,transform] duration-500`}
    />
  );
}

// ---------- Stories ----------
function StoriesRow({ stories, onOpen, seenMap }: { stories: Story[]; onOpen: (idx: number) => void; seenMap: Record<string, boolean> }) {
  return (
    <div className="px-3 py-2 overflow-x-auto no-scrollbar">
      <div className="flex gap-3">
        {stories.map((s, i) => (
          <button key={s.id} className="flex flex-col items-center gap-1 active:scale-[.98] transition" onClick={() => onOpen(i)} aria-label={`Abrir historia de ${s.author}`}>
            <div className={`p-[2px] rounded-full ${seenMap[s.id] ? "bg-base-300" : "bg-gradient-to-tr from-fuchsia-500 via-rose-500 to-amber-400"}`}>
              <div className="w-16 h-16 rounded-full overflow-hidden bg-base-300">
                <BlurImage src={s.avatar} alt={s.author} className="w-16 h-16 object-cover" />
              </div>
            </div>
            <span className="text-xs max-w-[4rem] truncate">{s.author}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function StoryViewer({
  open,
  idx,
  stories,
  onClose,
  onSeen,
}: {
  open: boolean;
  idx: number;
  stories: Story[];
  onClose: () => void;
  onSeen: (id: string) => void;
}) {
  const [i, setI] = useState(idx);
  const [paused, setPaused] = useState(false);
  const progressRef = useRef(0);
  useEffect(() => {
    setI(idx);
    progressRef.current = 0;
  }, [idx, open]);
  useEffect(() => {
    if (open) onSeen(stories[i].id);
  }, [open, i]);

  useEffect(() => {
    if (!open) return;
    const id = setInterval(() => {
      if (paused) return;
      progressRef.current += 0.02; // ~5s por historia
      if (progressRef.current >= 1) {
        progressRef.current = 0;
        setI((v) => Math.min(v + 1, stories.length - 1));
      }
    }, 100);
    return () => clearInterval(id);
  }, [open, paused, stories.length]);

  if (!open) return null;
  const s = stories[i];
  const go = (dir: number) => {
    progressRef.current = 0;
    setI((v) => Math.min(Math.max(0, v + dir), stories.length - 1));
  };

  return (
    <motion.div
      className="absolute inset-0 bg-black/90 z-40 flex flex-col"
      onMouseDown={() => setPaused(true)} onMouseUp={() => setPaused(false)} onTouchStart={() => setPaused(true)} onTouchEnd={() => setPaused(false)}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    >
      <div className="h-12 px-3 flex items-center justify-between text-white/90">
        <span className="font-medium">{s.author}</span>
        <button className="btn btn-ghost btn-sm text-white" onClick={onClose}>Cerrar</button>
      </div>
      <div className="flex-1 grid grid-cols-2">
        <button className="col-span-1" onClick={() => go(-1)} aria-label="Anterior" />
        <button className="col-span-1" onClick={() => go(1)} aria-label="Siguiente" />
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <motion.img src={s.imageUrl} alt={s.author} className="max-h-full max-w-full object-contain" initial={{ scale: .98, opacity: .8 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 22 }}/>
        </div>
      </div>
      <div className="p-3 flex items-center gap-1">
        {stories.map((_, k) => (
          <div key={k} className="flex-1 h-1 bg-white/30 rounded overflow-hidden">
            <motion.div
              className={`h-full ${k <= i ? "bg-white" : "bg-transparent"}`}
              animate={{ width: k < i ? "100%" : k === i ? `${progressRef.current * 100}%` : "0%" }}
            />
          </div>
        ))}
      </div>
    </motion.div>
  );
}

// ---------- Home tab ----------
function HomeTab({
  posts,
  onPostsChange,
  allStories,
  seenStories,
  setSeenStories,
  viewer,
  setViewer,
  onToast,
}: {
  posts: Post[];
  onPostsChange: (fn: (prev: Post[]) => Post[]) => void | ((arr: Post[]) => void);
  allStories: Story[];
  seenStories: Record<string, boolean>;
  setSeenStories: (fn: (prev: Record<string, boolean>) => Record<string, boolean>) => void;
  viewer: { open: boolean; idx: number };
  setViewer: (v: { open: boolean; idx: number }) => void;
  onToast: (msg: string) => void;
}) {
  const openStory = (idx: number) => setViewer({ open: true, idx });
  const closeStory = () => setViewer({ open: false, idx: 0 });
  const markSeen = (id: string) => setSeenStories((prev) => ({ ...prev, [id]: true }));

  return (
    <div>
      <StoriesRow stories={allStories} onOpen={openStory} seenMap={seenStories} />
      <AnimatePresence>{viewer.open && <StoryViewer open={viewer.open} idx={viewer.idx} stories={allStories} onClose={closeStory} onSeen={markSeen} />}</AnimatePresence>

      <ul className="divide-y divide-base-300/70">
        {posts.map((p) => (
          <FeedPost key={p.id} post={p} onChange={(pp) => onPostsChange((prev) => prev.map((x) => (x.id === pp.id ? pp : x)))} onToast={onToast} />
        ))}
      </ul>
    </div>
  );
}

function Carousel({ images }: { images: string[] }) {
  const [i, setI] = useState(0);
  const wrap = (n: number) => (n + images.length) % images.length;
  const startX = useRef(0);
  const delta = useRef(0);
  const onTouchStart = (e: React.TouchEvent) => {
    startX.current = e.touches[0].clientX;
  };
  const onTouchMove = (e: React.TouchEvent) => {
    delta.current = e.touches[0].clientX - startX.current;
  };
  const onTouchEnd = () => {
    if (Math.abs(delta.current) > 40) {
      setI((v) => wrap(v + (delta.current < 0 ? 1 : -1)));
    }
    delta.current = 0;
  };
  return (
    <div className="relative" onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}>
      <BlurImage src={images[i]} alt={`img-${i + 1}`} className="w-full aspect-square object-cover" />
      {images.length > 1 && (
        <>
          <button className="btn btn-ghost btn-xs absolute left-1 top-1/2 -translate-y-1/2" onClick={() => setI((v) => wrap(v - 1))} aria-label="Anterior">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button className="btn btn-ghost btn-xs absolute right-1 top-1/2 -translate-y-1/2" onClick={() => setI((v) => wrap(v + 1))} aria-label="Siguiente">
            <ChevronRight className="w-4 h-4" />
          </button>
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
            {images.map((_, k) => (
              <span key={k} className={`w-1.5 h-1.5 rounded-full ${k === i ? "bg-white" : "bg-white/50"}`} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function FeedPost({ post, onChange, onToast }: { post: Post; onChange: (p: Post) => void; onToast: (msg: string) => void }) {
  const [heartBurst, setHeartBurst] = useState(false);
  const [sheet, setSheet] = useState(false);
  const like = () => {
    vibrate(20);
    onChange({ ...post, liked: !post.liked, likes: post.liked ? Math.max(0, post.likes - 1) : post.likes + 1 });
  };
  const save = () => onChange({ ...post, saved: !post.saved });
  const addComment = (txt: string) => {
    const t = txt.trim();
    if (!t) return;
    const c: Comment = { id: `${post.id}-${Date.now()}`, author: "Tú", content: t, timeISO: new Date().toISOString(), likes: 0 };
    onChange({ ...post, comments: [c, ...(post.comments || [])] });
  };
  const share = async () => {
    const url = `${location.origin}/post/${post.id}`;
    if ((navigator as any).share) {
      try {
        await (navigator as any).share({ title: BRAND.appName, text: post.caption, url });
        onToast("Compartido");
        return;
      } catch {}
    }
    try {
      await navigator.clipboard.writeText(url);
      onToast("Enlace copiado");
    } catch {
      onToast(url);
    }
  };
  const onDoubleTap = () => {
    if (!post.liked) like();
    setHeartBurst(true);
    setTimeout(() => setHeartBurst(false), 650);
  };

  const images = post.imageUrls || (post.imageUrl ? [post.imageUrl] : []);

  const toggleCommentLike = (id: string) => {
    const updated = (post.comments || []).map((c) =>
      c.id === id ? { ...c, liked: !c.liked, likes: (c.likes || 0) + (c.liked ? -1 : 1) } : c
    );
    onChange({ ...post, comments: updated });
  };

  return (
    <li className="bg-base-100">
      {/* Header */}
      <div className="px-3 py-2 flex items-center gap-2">
        <Avatar src={post.avatar} alt={post.author} size={10} />
        <div className="flex-1">
          <div className="text-sm font-medium leading-none">{post.author}</div>
          <div className="text-xs text-base-content/60">{timeAgo(post.timeISO)}</div>
        </div>
        <button className="btn btn-ghost btn-xs" onClick={() => setSheet(true)} aria-label="Más opciones">
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Media */}
      <div className="relative bg-base-200" onDoubleClick={onDoubleTap}>
        {images.length > 0 ? <Carousel images={images} /> : <div className="aspect-square" />}
        <AnimatePresence>
          {heartBurst && (
            <motion.div className="absolute inset-0 grid place-items-center"
              initial={{ scale: .6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: .9, opacity: 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 22 }}
            >
              <Heart className="w-24 h-24 text-white/90 drop-shadow-[0_6px_10px_rgba(0,0,0,0.6)]" fill="currentColor" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Actions */}
      <div className="px-3 py-2 flex items-center gap-4 text-xl">
        <button className={`btn btn-ghost btn-sm ${post.liked ? "text-rose-600" : ""}`} onClick={like} aria-pressed={!!post.liked} aria-label="Me gusta">
          <Heart className="w-6 h-6" fill={post.liked ? "currentColor" : "none"} />
        </button>
        <InlineComment onSend={addComment} />
        <button className="btn btn-ghost btn-sm" onClick={share} aria-label="Compartir">
          <Share2 className="w-6 h-6" />
        </button>
        <div className="ml-auto" />
        <button className={`btn btn-ghost btn-sm ${post.saved ? "text-primary" : ""}`} onClick={save} aria-label="Guardar">
          <Bookmark className="w-6 h-6" fill={post.saved ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="px-3 pb-3 text-sm">
        <div className="font-semibold">{post.likes} me gusta</div>
        <p className="mt-1">
          <span className="font-semibold mr-1">{post.author}</span>
          {post.caption}
        </p>
        {post.comments && post.comments.length > 0 && (
          <details className="mt-2">
            <summary className="text-xs text-base-content/70 cursor-pointer">Ver {post.comments.length} comentario(s)</summary>
            <div className="mt-1 space-y-2">
              {post.comments.map((c) => (
                <div key={c.id} className="text-sm flex items-center gap-2">
                  <span className="font-medium mr-1">{c.author}</span>
                  <span className="flex-1">{c.content}</span>
                  <button className={`btn btn-ghost btn-xs ${c.liked ? "text-rose-600" : ""}`} onClick={() => toggleCommentLike(c.id)} aria-label="Me gusta al comentario">
                    <Heart className="w-4 h-4" fill={c.liked ? "currentColor" : "none"} /> <span className="text-xs ml-1">{c.likes || 0}</span>
                  </button>
                </div>
              ))}
            </div>
          </details>
        )}
      </div>

      {/* Bottom Sheet */}
      <AnimatePresence>
        {sheet && (
          <motion.div className="absolute inset-0 z-40" aria-modal
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setSheet(false)}
          >
            <div className="absolute inset-0 bg-black/50" />
            <motion.div
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ type: "spring", stiffness: 380, damping: 32 }}
              className="absolute inset-x-0 bottom-0 bg-base-100 rounded-t-2xl p-3 shadow-2xl border-t border-base-300/70"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto w-12 h-1.5 rounded-full bg-base-300 mb-2" />
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium">Opciones</span>
                <button className="btn btn-ghost btn-xs" onClick={() => setSheet(false)}>
                  Cerrar
                </button>
              </div>
              <ul className="menu menu-sm">
                <li><button onClick={()=>{ onToast("Enlace copiado"); setSheet(false); }}>Copiar enlace</button></li>
                <li><button onClick={()=>{ onToast("Reportado"); setSheet(false); }}>Reportar</button></li>
                <li><button onClick={()=>{ onToast("Dejar de seguir"); setSheet(false); }}>Dejar de seguir</button></li>
                <li><button onClick={()=>{ onToast("Ocultado"); setSheet(false); }}>Ocultar</button></li>
              </ul>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

function HomeSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="p-3 flex gap-3 overflow-x-auto">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="w-16 h-16 rounded-full bg-base-300" />
        ))}
      </div>
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="border-t border-base-300/70">
          <div className="h-10" />
          <div className="aspect-square bg-base-300" />
          <div className="h-16" />
        </div>
      ))}
    </div>
  );
}

function Avatar({ src, alt, size = 8 }: { src?: string; alt: string; size?: number }) {
  const cls = `w-${size} h-${size}`;
  if (src) {
    return (
      <div className="avatar">
        <div className={`${cls} rounded-full overflow-hidden bg-base-300`}>
          <img src={src} alt={alt} />
        </div>
      </div>
    );
  }
  const initials = alt
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() ?? "")
    .join("");
  return (
    <div className="avatar placeholder">
      <div className={`${cls} rounded-full bg-base-300 text-base-content/70 grid place-items-center text-sm`}>
        <span>{initials || "FL"}</span>
      </div>
    </div>
  );
}

function InlineComment({ onSend }: { onSend: (txt: string) => void }) {
  const [open, setOpen] = useState(false);
  const [val, setVal] = useState("");
  const ref = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    if (open) ref.current?.focus();
  }, [open]);
  const submit = () => {
    if (val.trim()) {
      onSend(val);
      setVal("");
      setOpen(false);
    }
  };
  return (
    <div className="inline-flex items-center gap-2">
      <button className="btn btn-ghost btn-sm" onClick={() => setOpen((s) => !s)} aria-expanded={open} aria-label="Comentar">
        <MessageCircle className="w-6 h-6" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 6 }}
            className="flex items-center gap-2"
          >
            <input
              ref={ref}
              value={val}
              onChange={(e) => setVal(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") submit();
                if (e.key === "Escape") {
                  setVal("");
                  setOpen(false);
                }
              }}
              placeholder="Comentario..."
              className="input input-sm input-bordered w-40"
            />
            <button className="btn btn-primary btn-xs" onClick={submit}>
              Enviar
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------- Search tab (mosaico) ----------
function SearchTab({ grid, onOpen }: { grid: string[]; onOpen: (src: string) => void }) {
  const [q, setQ] = useState("");
  const filtered = grid.filter((_, i) => (q ? String(i).includes(q) : true));
  return (
    <div>
      <div className="p-2">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-base-content/50" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar (demo)" className="input input-bordered input-sm w-full pl-9 rounded-full" />
        </div>
      </div>
      <div className="p-1 grid grid-cols-3 auto-rows-[1fr] gap-1">
        {filtered.map((src, i) => {
          const big = i % 7 === 0; // mosaico grande
          return (
            <button key={i} onClick={() => onOpen(src)} className={`block group active:scale-[.99] transition ${big ? "col-span-2 row-span-2" : ""}`}>
              <BlurImage src={src} alt={`explore-${i}`} className="aspect-square object-cover w-full h-full group-active:opacity-80" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ---------- New post tab (editor) ----------
function NewPostTab({
  draftCaption,
  setDraftCaption,
  draftImage,
  setDraftImage,
  editor,
  setEditor,
  onPublish,
}: {
  draftCaption: string;
  setDraftCaption: (s: string) => void;
  draftImage: string | null;
  setDraftImage: (s: string | null) => void;
  editor: { aspect: "1:1" | "16:9"; zoom: number; bright: number; sat: number };
  setEditor: (e: { aspect: "1:1" | "16:9"; zoom: number; bright: number; sat: number }) => void;
  onPublish: (p: Post) => void;
}) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const pickFile = () => fileRef.current?.click();

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      const url = URL.createObjectURL(f);
      setDraftImage(url);
    }
  };

  const publish = () => {
    if (!draftImage) return;
    const p: Post = {
      id: `p-${Date.now()}`,
      author: "Tú",
      avatar: STOCK.avatars[3],
      imageUrls: [draftImage],
      caption: draftCaption || "",
      likes: 0,
      timeISO: new Date().toISOString(),
      comments: [],
    };
    onPublish(p);
  };

  return (
    <div className="p-3 space-y-3">
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      <div className="flex items-center justify-between gap-2">
        <div className="join join-horizontal">
          <button className={`btn btn-sm join-item ${editor.aspect === "1:1" ? "btn-active" : ""}`} onClick={() => setEditor({ ...editor, aspect: "1:1" })}>
            1:1
          </button>
          <button className={`btn btn-sm join-item ${editor.aspect === "16:9" ? "btn-active" : ""}`} onClick={() => setEditor({ ...editor, aspect: "16:9" })}>
            16:9
          </button>
        </div>
        <div className="text-xs text-base-content/60">
          Zoom {editor.zoom.toFixed(1)}× · Brillo {editor.bright}% · Sat {editor.sat}%
        </div>
      </div>

      <motion.div
        className={`${editor.aspect === "1:1" ? "aspect-square" : "aspect-video"} bg-base-200 rounded-xl grid place-items-center overflow-hidden`}
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      >
        {draftImage ? (
          <div className="w-full h-full">
            <img
              src={draftImage}
              alt="preview"
              className="w-full h-full object-cover"
              style={{ transform: `scale(${editor.zoom})`, filter: `brightness(${editor.bright}%) saturate(${editor.sat}%)` }}
            />
          </div>
        ) : (
          <button className="btn" onClick={pickFile}>
            Selecciona una imagen
          </button>
        )}
      </motion.div>

      <div className="grid grid-cols-3 gap-3">
        <label className="form-control">
          <span className="label-text">Zoom</span>
          <input type="range" min={1} max={2} step={0.1} value={editor.zoom} onChange={(e) => setEditor({ ...editor, zoom: Number(e.target.value) })} className="range" />
        </label>
        <label className="form-control">
          <span className="label-text">Brillo</span>
          <input type="range" min={70} max={130} step={1} value={editor.bright} onChange={(e) => setEditor({ ...editor, bright: Number(e.target.value) })} className="range" />
        </label>
        <label className="form-control">
          <span className="label-text">Saturación</span>
          <input type="range" min={70} max={150} step={1} value={editor.sat} onChange={(e) => setEditor({ ...editor, sat: Number(e.target.value) })} className="range" />
        </label>
      </div>

      <motion.textarea value={draftCaption} onChange={(e) => setDraftCaption(e.target.value)} placeholder="Escribe un pie de foto..." className="textarea textarea-bordered w-full" rows={3} initial={{ opacity: 0 }} animate={{ opacity: 1 }} />
      <div className="flex justify-between">
        <button className="btn btn-ghost" onClick={pickFile}>
          Cambiar imagen
        </button>
        <button className="btn btn-primary" onClick={() => { vibrate(15); publish(); }} disabled={!draftImage}>
          Publicar
        </button>
      </div>
    </div>
  );
}

// ---------- Reels tab (overlay acciones) ----------
function ReelsTab({ images }: { images: string[] }) {
  const [liked, setLiked] = useState<Record<number, boolean>>({});
  return (
    <div className="h-full overflow-y-auto snap-y snap-mandatory">
      {images.map((src, i) => (
        <div key={i} className="h-full snap-start relative">
          <img src={src} alt={`reel-${i}`} className="w-full h-full object-cover" />
          <div className="absolute bottom-0 inset-x-0 p-3 bg-gradient-to-t from-black/60 to-transparent text-white">
            <div className="text-sm font-medium">{BRAND.handle}</div>
            <div className="text-xs opacity-80">Reel #{i + 1}</div>
          </div>
          <div className="absolute right-2 bottom-20 flex flex-col items-center gap-3 text-white">
            <button className={`btn btn-circle btn-sm ${liked[i] ? "bg-rose-600 border-none" : "btn-ghost"}`} onClick={() => setLiked((p) => ({ ...p, [i]: !p[i] }))} aria-label="Me gusta">
              <Heart className="w-5 h-5" fill={liked[i] ? "currentColor" : "none"} />
            </button>
            <button className="btn btn-circle btn-sm btn-ghost" aria-label="Comentar">
              <MessageCircle className="w-5 h-5" />
            </button>
            <button className="btn btn-circle btn-sm btn-ghost" aria-label="Compartir">
              <Share2 className="w-5 h-5" />
            </button>
            <button className="btn btn-circle btn-sm btn-ghost" aria-label="Guardar">
              <Bookmark className="w-5 h-5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------- Profile tab ----------
function ProfileTab({
  myPosts,
  totalPosts,
  saved,
  profile,
  setProfile,
  onAvatarChange,
}: {
  myPosts: Post[];
  totalPosts: number;
  saved: Post[];
  profile: { name: string; bio: string; avatar?: string };
  setProfile: (p: { name: string; bio: string; avatar?: string }) => void;
  onAvatarChange: (url: string)=>void;
}) {
  type PTab = "grid" | "reels" | "saved" | "tagged";
  const [ptab, setPTab] = useState<PTab>("grid");
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [bio, setBio] = useState(profile.bio);

  const fileRef = useRef<HTMLInputElement|null>(null);
  const pickAvatar = ()=> fileRef.current?.click();
  const handleAvatar = (e: React.ChangeEvent<HTMLInputElement>)=>{
    const f = e.target.files?.[0];
    if(!f) return;
    const url = URL.createObjectURL(f);
    onAvatarChange(url);
  };

  const saveProfile = () => {
    setProfile({ ...profile, name, bio });
    setEditing(false);
  };

  return (
    <div>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleAvatar} />
      <div className="p-4 flex items-center gap-4">
        <button onClick={pickAvatar} className="relative group">
          <Avatar src={profile.avatar || STOCK.avatars[3]} alt={profile.name} size={16} />
          <span className="absolute inset-0 grid place-items-center rounded-full text-xs opacity-0 group-hover:opacity-100 transition bg-black/30 text-white">Cambiar</span>
        </button>
        <div className="min-w-0">
          <div className="font-semibold truncate">{profile.name}</div>
          <div className="text-sm text-base-content/70">
            {myPosts.length} publicaciones · {Math.max(1, 128)} seguidores · {62} seguidos
          </div>
          <div className="mt-1 text-xs text-base-content/60">
            Total publicaciones en {BRAND.appName}: {totalPosts}
          </div>
        </div>
        <div className="ml-auto">
          <button className="btn btn-ghost btn-sm" onClick={() => setEditing(true)}>
            <Settings className="w-4 h-4" /> Editar
          </button>
        </div>
      </div>

      <div className="px-4 pb-2">
        <p className="text-sm whitespace-pre-wrap">{profile.bio}</p>
      </div>

      {/* Destacadas (mock) */}
      <div className="px-4 pb-2 overflow-x-auto">
        <div className="flex gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <div className="w-16 h-16 rounded-full border border-base-300 grid place-items-center">⭐</div>
              <span className="text-xs">Destacada {i + 1}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs tabs-bordered tabs-sm px-2">
        <button className={`tab ${ptab === "grid" ? "tab-active" : ""}`} onClick={() => setPTab("grid")}>Publicaciones</button>
        <button className={`tab ${ptab === "reels" ? "tab-active" : ""}`} onClick={() => setPTab("reels")}>Reels</button>
        <button className={`tab ${ptab === "saved" ? "tab-active" : ""}`} onClick={() => setPTab("saved")}>Guardados</button>
        <button className={`tab ${ptab === "tagged" ? "tab-active" : ""}`} onClick={() => setPTab("tagged")}>Etiquetadas</button>
      </div>

      {ptab === "grid" && (
        <div className="grid grid-cols-3 gap-1 p-1">
          {myPosts.length === 0 && <div className="col-span-3 p-6 text-center text-base-content/60">Aún no publicas nada. ¡Sube tu primera foto en “Nuevo”! 🙂</div>}
          {myPosts.map((p) => (
            <div key={p.id} className="relative">
              <img src={p.imageUrls?.[0] || (p.imageUrl as string)} alt={p.caption.slice(0, 20)} className="w-full aspect-square object-cover" />
            </div>
          ))}
        </div>
      )}

      {ptab === "reels" && (
        <div className="grid grid-cols-2 gap-1 p-1">
          {myPosts.filter((p) => p.isReel).map((p) => (
            <div key={p.id} className="relative">
              <img src={p.imageUrls?.[0] || (p.imageUrl as string)} alt={p.caption.slice(0, 20)} className="w-full aspect-[9/16] object-cover" />
            </div>
          ))}
          {myPosts.filter((p) => p.isReel).length === 0 && <div className="col-span-2 p-6 text-center text-base-content/60">Sin reels aún.</div>}
        </div>
      )}

      {ptab === "saved" && (
        <div className="grid grid-cols-3 gap-1 p-1">
          {saved.length === 0 && <div className="col-span-3 p-6 text-center text-base-content/60">Nada guardado todavía.</div>}
          {saved.map((p) => (
            <div key={p.id} className="relative">
              <img src={p.imageUrls?.[0] || (p.imageUrl as string)} alt={p.caption.slice(0, 20)} className="w-full aspect-square object-cover" />
            </div>
          ))}
        </div>
      )}

      {ptab === "tagged" && <div className="p-6 text-center text-base-content/60">Aún no te han etiquetado.</div>}

      <AnimatePresence>
        {editing && (
          <motion.div className="absolute inset-0 z-40" onClick={() => setEditing(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-black/50"></div>
            <motion.div
              className="absolute inset-x-0 bottom-0 bg-base-100 rounded-t-2xl p-4 shadow-2xl border-t border-base-300/70"
              onClick={(e) => e.stopPropagation()}
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
            >
              <div className="mx-auto w-12 h-1.5 rounded-full bg-base-300 mb-3"></div>
              <div className="flex items-center justify-between mb-3">
                <span className="font-medium">Editar perfil</span>
                <button className="btn btn-ghost btn-xs" onClick={() => setEditing(false)}>
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2">
                <label className="form-control">
                  <span className="label-text">Nombre</span>
                  <input className="input input-bordered" value={name} onChange={(e) => setName(e.target.value)} />
                </label>
                <label className="form-control">
                  <span className="label-text">Bio</span>
                  <textarea className="textarea textarea-bordered" value={bio} onChange={(e) => setBio(e.target.value)} rows={3} />
                </label>
              </div>
              <div className="mt-3 flex justify-end gap-2">
                <button className="btn btn-ghost" onClick={() => setEditing(false)}>
                  Cancelar
                </button>
                <button className="btn btn-primary" onClick={saveProfile}>
                  Guardar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ---------- Chat Drawer ----------
function ChatDrawer({ chats, setChats, onClose }: { chats: Chat[]; setChats: (fn: any) => void; onClose: () => void }) {
  const [activeId, setActiveId] = useState<string | null>(chats[0]?.id || null);
  const [view, setView] = useState<"list" | "thread">("list");
  const [msg, setMsg] = useState("");
  const [likedMsgs, setLikedMsgs] = useState<Record<string, boolean>>({});
  const [search, setSearch] = useState("");
  const [actionsOpen, setActionsOpen] = useState(false); // nuevo: menu de acciones en header

  const send = () => {
    const t = msg.trim();
    if (!t || !activeId) return;
    vibrate(10);
    const m: ChatMessage = { id: `m-${Date.now()}`, from: "yo", text: t, timeISO: new Date().toISOString() };
    setChats((prev: Chat[]) => prev.map((c) => (c.id === activeId ? { ...c, messages: [...c.messages, m], unread: 0 } : c)));
    setMsg("");
  };

  const toggleLikeMsg = (id: string) => setLikedMsgs((p) => ({ ...p, [id]: !p[id] }));

  const activeChat = chats.find((c) => c.id === activeId) || null;
  const filtered = chats.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      (c.messages[c.messages.length - 1]?.text || "").toLowerCase().includes(search.toLowerCase())
  );

  // doble tap touch
  const lastTap = useRef<number>(0);
  const onDoubleTap = (id: string) => {
    const now = Date.now();
    if (now - lastTap.current < 300) toggleLikeMsg(id);
    lastTap.current = now;
  };

  return (
    <motion.div className="absolute inset-0 z-50" role="dialog" aria-modal="true"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        className="absolute inset-0 flex flex-col"
        initial={{ y: 24, scale: 0.99, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: 10, scale: 0.995, opacity: 0 }}
        transition={{ type: "spring", stiffness: 420, damping: 32 }}
      >
        {/* Header */}
        <div className="h-12 px-3 flex items-center gap-3 border-b border-base-300/60 bg-base-100/90 backdrop-blur relative">
          {view === "thread" ? (
            <>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setView("list");
                  setActiveId(null);
                }}
                aria-label="Volver"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2 min-w-0">
                <Avatar src={activeChat?.avatar} alt={activeChat?.name || "Chat"} size={10} />
                <div className="min-w-0">
                  <div className="font-medium truncate">{activeChat?.name || "Chat"}</div>
                  <div className="text-xs text-base-content/60">Activo</div>
                </div>
              </div>

              {/* action buttons: ocultar algunos en pantallas pequeñas, agrupar en "More" */}
              <div className="ml-auto flex items-center gap-1">
                {/* mantener un par de acciones visibles en sm+; en xs se ocultan para evitar overflow */}
                <button className="btn btn-ghost btn-sm hidden sm:inline-flex" aria-label="Videollamada" onClick={()=>{}}>
                  <Video className="w-5 h-5" />
                </button>
                <button className="btn btn-ghost btn-sm hidden sm:inline-flex" aria-label="Llamada" onClick={()=>{}}>
                  <Phone className="w-5 h-5" />
                </button>

                {/* More button siempre visible */}
                <div className="relative">
                  <button className="btn btn-ghost btn-sm" onClick={() => setActionsOpen((s) => !s)} aria-expanded={actionsOpen} aria-label="Más acciones">
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                  {actionsOpen && (
                    <div className="absolute right-0 mt-2 w-40 bg-base-100 border border-base-300 rounded-md shadow-lg z-50">
                      <button className="w-full text-left px-3 py-2 hover:bg-base-200" onClick={()=>{ /* ejemplo: abrir info */ setActionsOpen(false); }}>
                        Info
                      </button>
                      <button className="w-full text-left px-3 py-2 hover:bg-base-200" onClick={()=>{ /* ejemplo: iniciar llamada */ setActionsOpen(false); }}>
                        Llamar
                      </button>
                      <button className="w-full text-left px-3 py-2 hover:bg-base-200" onClick={()=>{ onClose(); setActionsOpen(false); }}>
                        Cerrar
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="font-semibold">Mensajes</div>
              <div className="ml-auto" />
              <button className="btn btn-ghost btn-sm" onClick={onClose}>
                Cerrar
              </button>
            </>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-hidden">
          {view === "list" && (
            <div className="h-full flex flex-col">
              <div className="p-2">
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar" className="input input-bordered w-full rounded-full" />
              </div>
              <div className="flex-1 overflow-y-auto px-2 pb-2 phone-scroll">
                <ul className="space-y-2">
                  {filtered.map((c) => (
                    <li key={c.id}>
                      <button
                        className="w-full text-left p-2 rounded-xl hover:bg-base-200/80 transition-colors flex items-center gap-3 active:scale-[.99]"
                        onClick={() => {
                          setActiveId(c.id);
                          setView("thread");
                        }}
                      >
                        {/* story ring */}
                        <div className="p-[2px] rounded-full bg-gradient-to-tr from-fuchsia-500 via-rose-500 to-amber-400">
                          <div className="rounded-full overflow-hidden">
                            <Avatar src={c.avatar} alt={c.name} size={10} />
                          </div>
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium truncate">{c.name}</div>
                          <div className="text-xs text-base-content/70 truncate">{c.messages[c.messages.length - 1]?.text || "Nuevo chat"}</div>
                        </div>
                        {c.unread ? <span className="ml-auto w-2 h-2 rounded-full bg-primary" /> : null}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {view === "thread" && activeChat && (
            <div className="h-full flex flex-col">
              {/* messages */}
              <div className="flex-1 overflow-y-auto p-3 space-y-3 phone-scroll">
                {activeChat.messages.map((m, idx) => {
                  const mine = m.from === "yo";
                  const lastOwn = mine && idx === activeChat.messages.length - 1;
                  return (
                    <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                      <div
                        onDoubleClick={() => toggleLikeMsg(m.id)}
                        onTouchStart={() => onDoubleTap(m.id)}
                        className={`max-w-[75%] px-3 py-2 rounded-2xl shadow-sm relative ${
                          mine ? "text-white bg-gradient-to-r from-indigo-500 to-fuchsia-500" : "bg-base-200 text-base-content"
                        }`}
                      >
                        <div className="text-sm">{m.text}</div>
                        <div className={`text-[10px] mt-1 ${mine ? "text-white/70" : "text-base-content/60"} text-right`}>{timeAgo(m.timeISO)}</div>
                        {likedMsgs[m.id] && <Heart className={`absolute ${mine ? "-left-4" : "-right-4"} -bottom-3 w-4 h-4 text-rose-500`} fill="currentColor" />}
                        {lastOwn && <div className="text-[10px] text-base-content/60 mt-1 text-right">Visto</div>}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* input */}
              <div className="p-2 border-t border-base-300/60 bg-base-100/90 backdrop-blur">
                <div className="flex items-center gap-2">
                  <button className="btn btn-ghost btn-square btn-sm" aria-label="Cámara">
                    <Camera className="w-5 h-5" />
                  </button>
                  <div className="flex-1 relative">
                    <input
                      value={msg}
                      onChange={(e) => setMsg(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") send();
                      }}
                      placeholder="Mensaje..."
                      className="input input-bordered w-full rounded-full pr-10"
                    />
                    {/* quick like when empty */}
                    {msg.trim() === "" && (
                      <button
                        className="absolute right-1 top-1/2 -translate-y-1/2 btn btn-ghost btn-xs"
                        onClick={() => {
                          if (!activeId) return;
                          const m: ChatMessage = { id: `m-${Date.now()}`, from: "yo", text: "❤️", timeISO: new Date().toISOString() };
                          setChats((prev: Chat[]) => prev.map((c) => (c.id === activeId ? { ...c, messages: [...c.messages, m] } : c)));
                        }}
                      >
                        <Heart className="w-4 h-4 text-rose-500" />
                      </button>
                    )}
                  </div>
                  {/* send when has text */}
                  {msg.trim() ? (
                    <button className="btn btn-primary btn-sm rounded-full" onClick={send} aria-label="Enviar">
                      <Send className="w-4 h-4" />
                    </button>
                  ) : (
                    <button className="btn btn-ghost btn-square btn-sm" aria-label="Stickers/Info">
                      <Info className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

// ---------- Cámara Mock ----------
function CameraMock({ onClose, onPick }: { onClose: ()=>void; onPick:(url:string)=>void }) {
  const fileRef = useRef<HTMLInputElement|null>(null);
  const pick = ()=> fileRef.current?.click();
  const onChange=(e: React.ChangeEvent<HTMLInputElement>)=>{
    const f = e.target.files?.[0];
    if(!f) return;
    const url = URL.createObjectURL(f);
    onPick(url);
  };
  return (
    <motion.div className="absolute inset-0 z-50"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-black/50" onClick={onClose}></div>
      <motion.div
        initial={{ y: 18, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 12, opacity: 0 }}
        transition={{ type: "spring", stiffness: 420, damping: 30 }}
        className="absolute inset-6 rounded-3xl bg-black/75 border border-white/10 grid grid-rows-[1fr_auto] overflow-hidden"
      >
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onChange} />
        <div className="relative grid place-items-center">
          <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-25">
            {Array.from({ length: 9 }).map((_,i)=>(<div key={i} className="border border-white/10" />))}
          </div>
          <div className="text-white/70 text-sm">Simulación de cámara (elige una imagen)</div>
        </div>
        <div className="p-3 flex items-center justify-between bg-black/50">
          <button className="btn btn-ghost btn-sm text-white" onClick={onClose}><X className="w-4 h-4"/> Cerrar</button>
          <button className="btn btn-primary btn-circle" onClick={pick} aria-label="Disparar" />
          <button className="btn btn-ghost btn-sm text-white" onClick={pick}>Galería</button>
        </div>
      </motion.div>
    </motion.div>
  );
}