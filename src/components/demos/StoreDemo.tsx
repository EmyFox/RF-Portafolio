// @ts-nocheck
import React, { useEffect, useMemo, useRef, useState } from "react";
import IMAGES from './imagenesstore.js';
import { PRODUCTS as STORE_PRODUCTS, FX as STORE_FX, TEXTS } from './textostore.js';

/* ================================== Datos / Utils ================================== */
const MXN = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });
const USD = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const EUR = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });

const FX = STORE_FX;

const formatMoney = (amountMXN, currency) => {
  const value = amountMXN * FX[currency];
  if (currency === "MXN") return MXN.format(value);
  if (currency === "USD") return USD.format(value);
  return EUR.format(value);
};

/* Persistencia simple */
function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  }, [key, value]);
  return [value, setValue];
}

/* ================================== Iconos (SVG puros) ================================== */
const IconBag = (p) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" {...p}>
    <path d="M6 7h12l1 12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2L6 7Z" strokeWidth="1.5" />
    <path d="M9 7a3 3 0 1 1 6 0" strokeWidth="1.5" />
  </svg>
);
const IconHeart = ({ filled, ...p }) => (
  <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" fill={filled ? "currentColor" : "none"} {...p}>
    <path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0l-.6.6-.6-.6a5.4 5.4 0 0 0-7.6 7.6l8.2 8.2 8.2-8.2a5.4 5.4 0 0 0 0-7.6Z" strokeWidth="1.2"/>
  </svg>
);
const IconMenu = (p) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" {...p}>
    <path d="M3 6h18M3 12h18M3 18h18" strokeWidth="1.5" />
  </svg>
);
const IconClose = (p) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" {...p}>
    <path d="M6 6l12 12M18 6l-12 12" strokeWidth="1.5" />
  </svg>
);
const IconSunMoon = (p) => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" {...p}>
    <path d="M12 3v2M12 19v2M21 12h-2M5 12H3M17.66 6.34l-1.41 1.41M7.75 16.25l-1.41 1.41" strokeWidth="1.5"/>
    <circle cx="12" cy="12" r="4" strokeWidth="1.5"/>
  </svg>
);

/* ================================== Marco iridiscente ================================== */
function ColorFrame({ children }) {
  return (
    <div className="relative">
      <div
        className="rounded-2xl p-[2px] shadow-2xl"
        style={{
          background:
            "conic-gradient(from 230deg at 10% 0%, #ffd9a0, #c7b8ff, #a8e8ff, #ffd9a0)",
        }}
      >
        <div className="rounded-[calc(1rem-2px)] overflow-hidden bg-white dark:bg-slate-950">
          {children}
        </div>
      </div>
    </div>
  );
}

/* ================================== Navbar + Mega ================================== */
function Navbar({
  onNav,
  cartCount,
  currency,
  setCurrency,
  dark,
  setDark,
  wishlistCount,
  setMobileOpen,
}) {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const link = "text-[13px] tracking-wide uppercase text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition";
  const topBg = solid ? "bg-white/80 dark:bg-slate-950/70 border-b border-black/5 dark:border-white/10" : "bg-white/40 dark:bg-slate-950/40";

  return (
    <div className={`sticky top-0 z-40 backdrop-blur-sm ${topBg}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-center justify-between py-4">
          {/* Left */}
          <div className="flex items-center gap-3">
            <button className="md:hidden rounded-md p-2 hover:bg-black/5 dark:hover:bg-white/10" onClick={() => setMobileOpen(true)}>
              <IconMenu />
            </button>
            <LogoARA />
          </div>

          {/* Center */}
          <nav className="hidden md:flex items-center gap-6">
            <Mega label="Mujer">
              <MegaGrid
                items={[
                  { img: IMAGES.look1, title: "Abrigos", id: "collection" },
                  { img: IMAGES.look2, title: "Vestidos", id: "collection" },
                  { img: IMAGES.detail1, title: "Sedas", id: "collection" },
                  { img: IMAGES.detail3, title: "Accesorios", id: "collection" },
                ]}
                onClick={onNav}
              />
            </Mega>
            <Mega label="Hombre">
              <MegaGrid
                items={[
                  { img: IMAGES.look3, title: "Sastrería", id: "collection" },
                  { img: IMAGES.detail2, title: "Camisas", id: "collection" },
                  { img: IMAGES.detail3, title: "Calzado", id: "collection" },
                  { img: IMAGES.detail1, title: "Cashmere", id: "collection" },
                ]}
                onClick={onNav}
              />
            </Mega>
            <button className={link} onClick={() => onNav("atelier")}>Atelier</button>
            <button className={link} onClick={() => onNav("editorial")}>Editorial</button>
            <button className={link} onClick={() => onNav("stores")}>Boutiques</button>
            <button className={link} onClick={() => onNav("faq")}>FAQ</button>
          </nav>

          {/* Right */}
          <div className="flex items-center gap-2">
            <select
              className="rounded-full border border-black/10 bg-white/70 px-3 py-2 text-[12px] uppercase tracking-wide text-slate-700 hover:bg-white dark:bg-slate-900 dark:border-white/10 dark:text-slate-200"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              aria-label="Moneda"
            >
              <option>MXN</option>
              <option>USD</option>
              <option>EUR</option>
            </select>
            <button
              className="hidden sm:inline-flex items-center gap-2 rounded-full border border-black/10 px-3 py-2 text-[12px] uppercase tracking-wide text-slate-700 hover:bg-white dark:text-slate-200 dark:border-white/10 dark:hover:bg-slate-900"
              onClick={() => setDark((v) => !v)}
              aria-label="Apariencia"
            >
              <IconSunMoon />
              {dark ? "Oscuro" : "Claro"}
            </button>
            <button
              onClick={() => onNav("wishlist")}
              className="relative rounded-full p-2 hover:bg-black/5 dark:hover:bg-white/10"
              aria-label="Wishlist"
            >
              <IconHeart />
              {wishlistCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-black text-[10px] text-white dark:bg-white dark:text-black">
                  {wishlistCount}
                </span>
              )}
            </button>
            <button
              onClick={() => onNav("cart")}
              className="relative rounded-full p-2 hover:bg-black/5 dark:hover:bg-white/10"
              aria-label="Bolsa"
            >
              <IconBag />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-black text-[10px] text-white dark:bg-white dark:text-black">
                  {cartCount}
                </span>
              )}
            </button>
            <button
              onClick={() => onNav("collection")}
              className="ml-1 hidden sm:inline-flex items-center justify-center rounded-full border border-black/10 px-4 py-2 text-[13px] font-medium tracking-wide uppercase text-slate-900 hover:bg-slate-50 dark:text-white dark:border-white/10 dark:hover:bg-white/10"
            >
              Comprar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function LogoARA() {
  return (
    <div className="flex items-center gap-3">
      <div className="grid h-8 w-8 place-items-center rounded-md bg-black text-white font-semibold dark:bg-white dark:text-black">
        A
      </div>
      <div className="text-xl font-semibold tracking-[0.35em] text-slate-900 dark:text-white">ARA</div>
    </div>
  );
}

function Mega({ label, children }) {
  return (
    <div className="group relative">
      <button className="text-[13px] tracking-wide uppercase text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition">
        {label}
      </button>
      <div className="pointer-events-none absolute left-1/2 z-30 mt-3 hidden w-[520px] -translate-x-1/2 group-hover:block group-hover:pointer-events-auto">
        <div className="overflow-hidden rounded-2xl border border-black/10 bg-white shadow-2xl dark:bg-slate-950 dark:border-white/10">
          {children}
        </div>
      </div>
    </div>
  );
}

function MegaGrid({ items, onClick }) {
  return (
    <div className="grid grid-cols-4">
      {items.map((it) => (
        <button
          key={it.title}
          onClick={() => onClick(it.id)}
          className="group flex flex-col border-r border-black/5 p-3 last:border-r-0 hover:bg-black/5 dark:hover:bg-white/5"
        >
          <div className="aspect-[3/4] overflow-hidden rounded-lg bg-slate-100">
            <img src={it.img} alt={it.title} className="h-full w-full object-cover transition group-hover:scale-[1.04]" />
          </div>
          <span className="mt-2 text-left text-[12px] font-medium uppercase tracking-wide text-slate-800 dark:text-slate-200">
            {it.title}
          </span>
        </button>
      ))}
    </div>
  );
}

/* ================================== Secciones ================================== */
function Hero({ onNav, reduceMotion }) {
  return (
    <section id="home" className="relative">
      <div className="relative h-[70vh] min-h-[560px] w-full overflow-hidden">
        <img src={IMAGES.hero} alt="ARA — Alta costura" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
        <div className="relative z-10 mx-auto flex h-full max-w-7xl items-end px-4 pb-10 sm:px-6">
          <div className="max-w-3xl">
            <h1 className="text-5xl font-semibold tracking-[0.25em] text-white sm:text-6xl">ARA</h1>
            <p className="mt-4 max-w-xl text-slate-100/90">
              Alta confección. Materiales nobles. Siluetas atemporales. Hecho por artesanos, pensado para trascender.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={() => onNav("shop")} className="rounded-full bg-black px-6 py-3 text-sm font-medium uppercase tracking-wide text-white hover:bg-black/90">
                New Arrivals
              </button>
              <button onClick={() => onNav("atelier")} className="rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-medium uppercase tracking-wide text-white backdrop-blur hover:bg-white/20">
                Cita Atelier
              </button>
            </div>
          </div>
        </div>

        {/* secondary hero overlay (fade in) */}
        {!reduceMotion && (
            <img
            src={IMAGES.hero2}
            alt=""
            className="pointer-events-none absolute right-[-8%] top-[-10%] hidden h-[65%] rounded-2xl border border-white/20 object-cover opacity-0 blur-sm md:block"
            style={{ animation: "ara-float 8s ease-in-out 0.4s forwards" }}
          />
        )}
      </div>

      <style>{`
        @keyframes ara-float {
          0% { transform: translateY(24px) scale(.98); opacity: 0; filter: blur(6px) }
          100% { transform: translateY(0) scale(1); opacity: .95; filter: blur(0) }
        }
      `}</style>
    </section>
  );
}

/* Slider comprable (scroll-snap) */
function ShopSlider({ products, onQuickView, onAdd, currency, onWishlist, wishlistIds }) {
  return (
    <section id="shop" className="bg-white dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <header className="mb-6 flex items-end justify-between">
          <div>
            <p className="text-[12px] uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Shop</p>
            <h2 className="mt-1 text-2xl font-semibold tracking-[0.02em] text-slate-900 dark:text-white">New Arrivals</h2>
          </div>
          <div className="hidden gap-2 sm:flex">
            <span className="rounded-full border border-black/10 px-3 py-1 text-[12px] text-slate-700 dark:text-slate-300 dark:border-white/10">Mujer</span>
            <span className="rounded-full border border-black/10 px-3 py-1 text-[12px] text-slate-700 dark:text-slate-300 dark:border-white/10">Hombre</span>
            <span className="rounded-full border border-black/10 px-3 py-1 text-[12px] text-slate-700 dark:text-slate-300 dark:border-white/10">Accesorios</span>
          </div>
        </header>

        <style>{`.ara-hide-scrollbar::-webkit-scrollbar{display:none}.ara-hide-scrollbar{-ms-overflow-style:none;scrollbar-width:none}`}</style>
        <div className="snap-x snap-mandatory overflow-x-auto ara-hide-scrollbar">
          <div className="flex gap-4 pr-4">
            {products.map((p) => (
              <article key={p.id} className="snap-start shrink-0 basis-[78%] sm:basis-[48%] lg:basis-[32%]">
                <div className="group relative overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm dark:bg-slate-950 dark:border-white/10">
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <img src={p.images[0]} alt={p.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
                    <button
                      onClick={() => onWishlist(p)}
                      className="absolute right-3 top-3 rounded-full bg-white/90 p-2 text-slate-700 hover:bg-white dark:bg-slate-900/80 dark:text-slate-100"
                      aria-label="Wishlist"
                      title="Agregar a favoritos"
                    >
                      <IconHeart filled={wishlistIds.has(p.id)} />
                    </button>
                    {p.badges?.[0] && (
                      <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium text-slate-800 dark:bg-slate-900/80 dark:text-slate-100">
                        {p.badges[0]}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between p-4">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">{p.name}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{p.category}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{formatMoney(p.priceMXN, currency)}</div>
                      <div className="mt-2 flex gap-2">
                        <button
                          className="rounded-full border border-black/10 px-3 py-1 text-[12px] uppercase tracking-wide text-slate-900 hover:bg-slate-50 dark:text-slate-100 dark:border-white/10 dark:hover:bg-white/5"
                          onClick={() => onQuickView(p)}
                        >
                          Ver
                        </button>
                        <button
                          className="rounded-full bg-black px-3 py-1 text-[12px] font-medium uppercase tracking-wide text-white hover:bg-black/90"
                          onClick={() => onAdd(p)}
                        >
                          Agregar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
}

/* Colección editorial (mosaico) */
function CollectionGrid({ onPreorder, currency }) {
  const items = [
    { id: "look-01", title: "AW·25 — Línea Umbral", price: 14999, img: IMAGES.look1 },
    { id: "look-02", title: "AW·25 — Seda Arquitectónica", price: 18999, img: IMAGES.look2 },
    { id: "look-03", title: "AW·25 — Cashmere Sastre", price: 22999, img: IMAGES.look3 },
  ];
  return (
    <section id="collection" className="bg-white dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <header className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-[0.2em] text-slate-900 dark:text-white">Colección AW·25</h2>
            <p className="mt-2 max-w-xl text-slate-600 dark:text-slate-400">Prendas de edición limitada con telas italianas y acabados a mano. Pre-orden disponible.</p>
          </div>
          <a href="#" className="hidden rounded-full border border-black/10 px-4 py-2 text-[13px] tracking-wide uppercase text-slate-900 hover:bg-slate-50 dark:text-slate-100 dark:border-white/10 dark:hover:bg-white/5 md:inline-flex">Ver lookbook</a>
        </header>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((c, idx) => (
            <article key={c.id} className={`group relative overflow-hidden rounded-2xl border border-black/10 bg-white dark:bg-slate-950 dark:border-white/10 ${idx === 0 ? "sm:row-span-2" : ""}`}>
              <div className="relative aspect-[4/5] sm:aspect-auto sm:h-full">
                <img src={c.img} alt={c.title} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                <div className="absolute bottom-3 right-3 rounded-full bg-white/90 px-3 py-1 text-[12px] font-medium text-slate-800 dark:bg-slate-900/80 dark:text-slate-100">
                  {formatMoney(c.price, currency)}
                </div>
              </div>
              <div className="absolute inset-x-0 bottom-0 p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-medium text-white drop-shadow">{c.title}</h3>
                  <button className="rounded-full bg-black/90 px-3 py-1 text-[12px] uppercase tracking-wide text-white backdrop-blur hover:bg-black" onClick={() => onPreorder(c)}>
                    Pre-orden
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Atelier / Materiales + Booking */
function Atelier({ onBook }) {
  const chips = ["Cashmere", "Seda Mulberry", "Algodón orgánico", "Cuero curtido vegetal"];
  return (
    <section id="atelier" className="relative bg-slate-50 dark:bg-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div className="grid grid-cols-3 gap-3 lg:order-2">
            <img className="h-56 w-full rounded-xl object-cover lg:h-72" src={IMAGES.detail1} alt="Material 1" />
            <img className="h-56 w-full rounded-xl object-cover lg:h-72" src={IMAGES.detail2} alt="Material 2" />
            <img className="h-56 w-full rounded-xl object-cover lg:h-72" src={IMAGES.detail3} alt="Material 3" />
          </div>
          <div className="lg:order-1">
            <p className="text-[12px] uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">ARA Atelier</p>
            <h3 className="mt-2 text-2xl font-semibold tracking-[0.02em] text-slate-900 dark:text-white">Sastrería contemporánea, tradición milimétrica</h3>
            <p className="mt-3 text-slate-600 dark:text-slate-400">Cada prenda ARA pasa por un proceso de patronaje y ajuste manual. Proveedores certificados con trazabilidad completa para garantizar longevidad y ética.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {chips.map((t) => (
                <span key={t} className="inline-flex items-center rounded-full border border-black/10 bg-white px-3 py-1 text-[12px] text-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:border-white/10">
                  {t}
                </span>
              ))}
            </div>
            <div className="mt-6">
              <button onClick={onBook} className="inline-flex items-center justify-center rounded-full bg-black px-5 py-3 text-sm font-medium uppercase tracking-wide text-white hover:bg-black/90">
                Solicitar cita privada
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="h-px w-full bg-gradient-to-r from-transparent via-amber-300/60 to-transparent" />
    </section>
  );
}

/* Editorial con marquee */
function Editorial() {
  const strip = [IMAGES.editorial1, IMAGES.editorial2, IMAGES.editorial3, IMAGES.look1, IMAGES.look2, IMAGES.look3];
  return (
    <section id="editorial" className="bg-white dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <header className="mb-6">
          <p className="text-[12px] uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Editorial</p>
          <h3 className="mt-2 text-2xl font-semibold tracking-[0.02em] text-slate-900 dark:text-white">Campaña — “Arquitectura de la tela”</h3>
        </header>
        <div className="relative overflow-hidden rounded-2xl border border-black/10 dark:border-white/10">
          <div className="absolute inset-0 bg-[radial-gradient(120%_60%_at_50%_0%,rgba(250,250,250,1),transparent)] dark:bg-[radial-gradient(120%_60%_at_50%_0%,rgba(10,10,10,1),transparent)]" />
          <div className="relative flex gap-4 p-4" style={{ animation: "ara-marquee 40s linear infinite" }}>
            {[...strip, ...strip].map((src, i) => (
              <div key={i} className="h-48 w-80 overflow-hidden rounded-xl">
                <img src={src} alt="Editorial" className="h-full w-full object-cover" />
              </div>
            ))}
          </div>
        </div>
        <style>{`
          @keyframes ara-marquee { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
        `}</style>
      </div>
    </section>
  );
}

/* Journal (artículos) */
function Journal() {
  const posts = [
    { id: "j1", title: "El valor del tiempo en la sastrería", img: IMAGES.detail1 },
    { id: "j2", title: "La seda: origen y trazabilidad", img: IMAGES.detail2 },
    { id: "j3", title: "Patronaje para siluetas atemporales", img: IMAGES.detail3 },
  ];
  return (
    <section id="journal" className="bg-slate-50 dark:bg-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <header className="mb-6">
          <p className="text-[12px] uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Journal</p>
          <h3 className="mt-2 text-2xl font-semibold tracking-[0.02em] text-slate-900 dark:text-white">Detrás de ARA</h3>
        </header>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <article key={p.id} className="overflow-hidden rounded-2xl border border-black/10 bg-white dark:bg-slate-950 dark:border-white/10">
              <div className="aspect-[3/2] overflow-hidden">
                <img src={p.img} alt={p.title} className="h-full w-full object-cover" />
              </div>
              <div className="p-4">
                <h4 className="text-sm font-medium text-slate-900 dark:text-slate-100">{p.title}</h4>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Lectura de 4 min</p>
                <button className="mt-3 rounded-full border border-black/10 px-3 py-1 text-[12px] uppercase tracking-wide text-slate-900 hover:bg-slate-50 dark:text-slate-100 dark:border-white/10 dark:hover:bg-white/5">
                  Leer
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Boutiques / Store locator */
function Stores() {
  const cities = {
    "CDMX — Polanco": { address: "Av. Anatole France 120", hours: "Lun-Sáb 11–20h", phone: "+52 55 0000 0000" },
    "Madrid — Salamanca": { address: "C/ Serrano 90", hours: "Lun-Sáb 10–20h", phone: "+34 91 000 0000" },
    "NYC — SoHo": { address: "94 Prince St", hours: "Lun-Dom 11–19h", phone: "+1 212 000 0000" },
  };
  const [sel, setSel] = useState(Object.keys(cities)[0]);
  return (
    <section id="stores" className="bg-white dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <header className="mb-6">
          <p className="text-[12px] uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Boutiques</p>
          <h3 className="mt-2 text-2xl font-semibold tracking-[0.02em] text-slate-900 dark:text-white">Localiza ARA</h3>
        </header>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-2">
            {Object.keys(cities).map((c) => (
              <button
                key={c}
                onClick={() => setSel(c)}
                className={`block w-full rounded-xl border p-4 text-left transition ${
                  sel === c
                    ? "border-black/20 bg-black/5 dark:bg-white/5 dark:border-white/20"
                    : "border-black/10 hover:bg-black/5 dark:border-white/10 dark:hover:bg-white/5"
                }`}
              >
                <div className="text-sm font-medium text-slate-900 dark:text-slate-100">{c}</div>
                <div className="text-xs text-slate-600 dark:text-slate-400">{cities[c].address}</div>
              </button>
            ))}
          </div>
          <div className="lg:col-span-2">
            <div className="overflow-hidden rounded-2xl border border-black/10 bg-slate-100 dark:border-white/10 dark:bg-slate-900">
              {/* Mapa placeholder */}
              <div className="grid h-64 place-items-center text-slate-500 dark:text-slate-400">[Mapa embebido]</div>
              <div className="border-t border-black/10 p-4 text-sm text-slate-700 dark:border-white/10 dark:text-slate-300">
                <b>{sel}</b> · {cities[sel].address} · {cities[sel].hours} · {cities[sel].phone}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* FAQ + Size Guide */
function FAQ() {
  const [open, setOpen] = useState("envio");
  const Row = ({ id, q, a }) => (
    <div className="rounded-xl border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-slate-950">
      <button className="flex w-full items-center justify-between text-left" onClick={() => setOpen(open === id ? "" : id)}>
        <span className="text-sm font-medium text-slate-900 dark:text-slate-100">{q}</span>
        <span className="text-xl text-slate-500">{open === id ? "−" : "+"}</span>
      </button>
      {open === id && <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{a}</p>}
    </div>
  );
  return (
    <section id="faq" className="bg-slate-50 dark:bg-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <header className="mb-6">
          <p className="text-[12px] uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Asistencia</p>
          <h3 className="mt-2 text-2xl font-semibold tracking-[0.02em] text-slate-900 dark:text-white">Preguntas frecuentes</h3>
        </header>
        <div className="grid gap-4 lg:grid-cols-2">
          <Row id="envio" q="Envíos & tiempos" a="Envío estándar 24–72h. Opciones express en checkout. Envíos internacionales disponibles." />
          <Row id="cambios" q="Cambios y devoluciones" a="Hasta 30 días desde la entrega. Prendas sin uso con etiquetas originales." />
          <Row id="tallas" q="Guía de tallas" a="Consulta la guía en la ficha de producto o agenda una cita virtual para asesoría personalizada." />
          <Row id="cuidado" q="Cuidado de prenda" a="Recomendamos limpieza en seco para lana y seda. Ver etiqueta de cuidados." />
        </div>
      </div>
    </section>
  );
}

/* Newsletter */
function Newsletter({ onSaved }) {
  const [email, setEmail] = useState("");
  const [ok, setOk] = useState(false);
  function onSubmit(e) {
    e.preventDefault();
    if (!email.includes("@")) return;
    try {
      const key = "ara.newsletter";
      const saved = JSON.parse(localStorage.getItem(key) || "[]");
      if (!saved.includes(email)) localStorage.setItem(key, JSON.stringify([...saved, email]));
      setOk(true);
      onSaved?.(email);
    } catch {}
  }
  return (
    <section id="contacto" className="bg-white dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="grid gap-8 rounded-2xl border border-black/10 p-6 dark:border-white/10 sm:grid-cols-2 sm:p-10">
          <div>
            <p className="text-[12px] uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">Suscríbete</p>
            <h4 className="mt-2 text-2xl font-semibold tracking-[0.02em] text-slate-900 dark:text-white">Acceso anticipado & lanzamientos privados</h4>
            <p className="mt-2 text-slate-600 dark:text-slate-400">Únete para recibir invitaciones a venta privada y pre-órdenes de colecciones cápsula.</p>
          </div>
          <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:justify-center">
            <div className="flex overflow-hidden rounded-full ring-1 ring-black/10 dark:ring-white/10">
              <input className="flex-1 bg-transparent px-5 py-3 text-sm outline-none placeholder:text-slate-400" placeholder="Tu correo" value={email} onChange={(e) => setEmail(e.target.value)} />
              <button type="submit" className="bg-black px-6 py-3 text-sm font-medium uppercase tracking-wide text-white hover:bg-black/90">Unirme</button>
            </div>
            {ok && <p className="text-sm text-emerald-600">¡Gracias! Te hemos agregado a la lista.</p>}
          </form>
        </div>
      </div>
    </section>
  );
}

/* Footer */
function Footer() {
  return (
    <footer className="bg-slate-50 dark:bg-slate-900">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <LogoARA />
          <p className="text-[12px] uppercase tracking-[0.3em] text-slate-500 dark:text-slate-400">
            © {new Date().getFullYear()} ARA — Todos los derechos reservados
          </p>
        </div>
      </div>
    </footer>
  );
}

/* ============================== Overlays / Drawers / Modals ============================== */
function QuickViewModal({ product, currency, onClose, onAdd, onWishlist, wishlisted }) {
  const [size, setSize] = useState(product.sizes?.[0] || "");
  const [color, setColor] = useState(product.colors?.[0] || "");
  const [qty, setQty] = useState(1);
  useEffect(() => { setSize(product.sizes?.[0] || ""); setColor(product.colors?.[0] || ""); setQty(1); }, [product]);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-950" onClick={(e) => e.stopPropagation()}>
        <div className="grid gap-0 md:grid-cols-2">
          <div className="bg-slate-100 dark:bg-slate-900">
            <img src={product.images?.[0]} alt={product.name} className="h-full max-h-[62vh] w-full object-cover" />
          </div>
          <div className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white">{product.name}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{product.category}</p>
              </div>
              <button className="rounded-full p-2 hover:bg-black/5 dark:hover:bg-white/10" onClick={onClose}><IconClose /></button>
            </div>

            <div className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">{formatMoney(product.priceMXN, currency)}</div>

            <div className="my-4 h-px w-full bg-slate-200 dark:bg-white/10" />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Talla</label>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((s) => (
                    <button key={s} className={`rounded-md border px-3 py-1 text-sm ${s === size ? "border-black bg-black text-white" : "border-slate-300 hover:bg-slate-100 dark:border-white/20 dark:hover:bg-white/10 dark:text-slate-200"}`} onClick={() => setSize(s)}>{s}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-300">Color</label>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((c) => (
                    <button key={c} className={`rounded-md border px-3 py-1 text-sm ${c === color ? "border-black bg-black text-white" : "border-slate-300 hover:bg-slate-100 dark:border-white/20 dark:hover:bg-white/10 dark:text-slate-200"}`} onClick={() => setColor(c)}>{c}</button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Cantidad</label>
              <div className="flex items-stretch overflow-hidden rounded-lg ring-1 ring-slate-300 dark:ring-white/20">
                <button className="px-3 py-1 hover:bg-slate-100 dark:hover:bg-white/10" onClick={() => setQty((q) => Math.max(1, q - 1))}>−</button>
                <input className="w-16 border-x border-slate-300 text-center text-sm outline-none dark:border-white/20 dark:bg-transparent" value={qty} onChange={(e) => setQty(Math.max(1, Math.min(99, Number(e.target.value) || 1)))} />
                <button className="px-3 py-1 hover:bg-slate-100 dark:hover:bg-white/10" onClick={() => setQty((q) => Math.min(99, q + 1))}>＋</button>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button className="flex-1 rounded-full bg-black px-5 py-3 text-sm font-medium uppercase tracking-wide text-white hover:bg-black/90"
                onClick={() => onAdd(product, { size, color, qty })}>
                Agregar al carrito
              </button>
              <button className="rounded-full border border-black/10 px-5 py-3 text-sm font-medium uppercase tracking-wide text-slate-900 hover:bg-slate-50 dark:text-slate-100 dark:border-white/10 dark:hover:bg-white/10"
                onClick={() => onWishlist(product)}>
                {wishlisted ? "En wishlist" : "Wishlist"}
              </button>
            </div>

            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">Envíos 24–72h. Cambios y devoluciones 30 días.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function CartDrawer({ open, onClose, items, onQty, onRemove, onClear, currency }) {
  const subtotal = items.reduce((s, it) => s + it.priceMXN * it.qty, 0);
  const iva = subtotal * 0.16;
  const shipping = subtotal >= 10000 ? 0 : 199;
  const total = subtotal + iva + shipping;

  return (
    <div className={`fixed top-0 right-0 z-50 h-full w-full transform bg-white shadow-2xl transition-transform duration-300 dark:bg-slate-950 sm:w-[420px] ${open ? "translate-x-0" : "translate-x-full"}`}>
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-white/10">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Bolsa ({items.reduce((a, b) => a + b.qty, 0)})</h3>
          <button className="rounded-full p-2 hover:bg-black/5 dark:hover:bg-white/10" onClick={onClose}><IconClose /></button>
        </div>

        {items.length === 0 ? (
          <div className="grid flex-1 place-items-center p-8 text-center">
            <div>
              <p className="text-lg font-medium text-slate-900 dark:text-white">Tu bolsa está vacía</p>
              <p className="text-sm text-slate-600 dark:text-slate-400">Agrega productos desde la tienda.</p>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-3 overflow-auto p-4">
              {items.map((it) => (
                <div key={it.key} className="flex gap-3 rounded-lg border border-slate-200 p-2 dark:border-white/10">
                  <div className="h-16 w-16 overflow-hidden rounded bg-slate-100">
                    <img src={it.img} alt={it.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-medium text-slate-900 dark:text-slate-100">{it.name}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">{it.color} · {it.size}</p>
                      </div>
                      <button className="rounded-md px-2 py-1 text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10" onClick={() => onRemove(it.key)}>Quitar</button>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-stretch overflow-hidden rounded-lg ring-1 ring-slate-300 dark:ring-white/20">
                        <button className="px-2 hover:bg-slate-100 dark:hover:bg-white/10" onClick={() => onQty(it.key, it.qty - 1)}>−</button>
                        <input className="w-12 border-x border-slate-300 text-center text-sm outline-none dark:border-white/20 dark:bg-transparent" value={it.qty} onChange={(e) => onQty(it.key, Math.max(1, Math.min(99, Number(e.target.value) || 1)))} />
                        <button className="px-2 hover:bg-slate-100 dark:hover:bg-white/10" onClick={() => onQty(it.key, it.qty + 1)}>＋</button>
                      </div>
                      <div className="font-semibold text-slate-900 dark:text-slate-100">{formatMoney(it.priceMXN * it.qty, currency)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-3 border-t border-slate-200 p-4 dark:border-white/10">
              <div className="space-y-1 text-sm">
                <div className="flex justify-between text-slate-700 dark:text-slate-300"><span>Subtotal</span><span>{formatMoney(subtotal, currency)}</span></div>
                <div className="flex justify-between text-slate-700 dark:text-slate-300"><span>IVA (16%)</span><span>{formatMoney(iva, currency)}</span></div>
                <div className="flex justify-between text-slate-700 dark:text-slate-300"><span>Envío</span><span>{shipping === 0 ? "Gratis" : formatMoney(shipping, currency)}</span></div>
                <div className="my-2 h-px w-full bg-slate-200 dark:bg-white/10" />
                <div className="flex justify-between text-base font-semibold text-slate-900 dark:text-slate-100"><span>Total</span><span>{formatMoney(total, currency)}</span></div>
              </div>
              <div className="flex gap-2">
                <button className="flex-1 rounded-full bg-black px-5 py-3 text-sm font-medium uppercase tracking-wide text-white hover:bg-black/90">Checkout (mock)</button>
                <button className="rounded-full border border-black/10 px-5 py-3 text-sm font-medium uppercase tracking-wide text-slate-900 hover:bg-slate-50 dark:text-slate-100 dark:border-white/10 dark:hover:bg-white/10" onClick={onClear}>Vaciar</button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function WishlistDrawer({ open, onClose, items, onRemove, onMoveToCart, currency }) {
  return (
    <div className={`fixed top-0 right-0 z-50 h-full w-full transform bg-white shadow-2xl transition-transform duration-300 dark:bg-slate-950 sm:w-[420px] ${open ? "translate-x-0" : "translate-x-full"}`}>
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-white/10">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Wishlist ({items.length})</h3>
          <button className="rounded-full p-2 hover:bg-black/5 dark:hover:bg-white/10" onClick={onClose}><IconClose /></button>
        </div>
        {items.length === 0 ? (
          <div className="grid flex-1 place-items-center p-8 text-center">
            <div>
              <p className="text-lg font-medium text-slate-900 dark:text-white">Sin favoritos</p>
              <p className="text-sm text-slate-600 dark:text-slate-400">Guarda piezas para verlas después.</p>
            </div>
          </div>
        ) : (
          <div className="flex-1 space-y-3 overflow-auto p-4">
            {items.map((it) => (
              <div key={it.id} className="flex gap-3 rounded-lg border border-slate-200 p-2 dark:border-white/10">
                <div className="h-16 w-16 overflow-hidden rounded bg-slate-100">
                  <img src={it.images?.[0]} alt={it.name} className="h-full w-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-slate-900 dark:text-slate-100">{it.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{formatMoney(it.priceMXN, currency)}</p>
                  <div className="mt-2 flex gap-2">
                    <button className="rounded-full bg-black px-3 py-1 text-[12px] uppercase tracking-wide text-white hover:bg-black/90" onClick={() => onMoveToCart(it)}>
                      Agregar
                    </button>
                    <button className="rounded-full border border-black/10 px-3 py-1 text-[12px] uppercase tracking-wide text-slate-900 hover:bg-slate-50 dark:text-slate-100 dark:border-white/10 dark:hover:bg-white/10" onClick={() => onRemove(it.id)}>
                      Quitar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function BookingModal({ open, onClose }) {
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [city, setCity] = useState("CDMX"); const [ok, setOk] = useState(false);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-950" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-black/10 p-4 dark:border-white/10">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Cita privada — ARA Atelier</h3>
          <button className="rounded-full p-2 hover:bg-black/5 dark:hover:bg-white/10" onClick={onClose}><IconClose /></button>
        </div>
        <div className="space-y-3 p-4">
          {ok ? (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-300 dark:border-emerald-900/30">¡Listo! Te contactaremos para confirmar tu cita.</div>
          ) : (
            <>
              <input className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black/20 dark:border-white/20 dark:text-slate-100" placeholder="Nombre completo" value={name} onChange={(e) => setName(e.target.value)} />
              <input className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black/20 dark:border-white/20 dark:text-slate-100" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <select className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-black/20 dark:border-white/20 dark:text-slate-100" value={city} onChange={(e) => setCity(e.target.value)}>
                <option>CDMX</option><option>Madrid</option><option>NYC</option>
              </select>
              <button className="w-full rounded-full bg-black px-5 py-3 text-sm font-medium uppercase tracking-wide text-white hover:bg-black/90" onClick={() => setOk(true)}>Solicitar</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ConciergeWidget({ open, setOpen }) {
  const [msg, setMsg] = useState("");
  return (
    <>
      <button className="fixed bottom-4 right-4 z-40 rounded-full bg-black px-4 py-3 text-sm font-medium uppercase tracking-wide text-white shadow-lg hover:bg-black/90 dark:bg-white dark:text-black"
        onClick={() => setOpen(!open)}>
        Concierge
      </button>
      <div className={`fixed bottom-20 right-4 z-40 w-[320px] overflow-hidden rounded-2xl border border-black/10 bg-white shadow-2xl transition-all dark:bg-slate-950 dark:border-white/10 ${open ? "opacity-100" : "pointer-events-none translate-y-4 opacity-0"}`}>
        <div className="border-b border-black/10 p-3 text-sm font-medium text-slate-900 dark:border-white/10 dark:text-white">Asesor ARA</div>
        <div className="max-h-60 overflow-auto p-3 text-sm text-slate-600 dark:text-slate-300">
          <p>¡Hola! ¿Necesitas ayuda de tallas o disponibilidad?</p>
        </div>
        <div className="flex items-center gap-2 border-t border-black/10 p-3 dark:border-white/10">
          <input className="flex-1 rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-white/20 dark:text-slate-100" placeholder="Escribe tu mensaje…" value={msg} onChange={(e) => setMsg(e.target.value)} />
          <button className="rounded-lg bg-black px-3 py-2 text-sm text-white hover:bg-black/90">Enviar</button>
        </div>
      </div>
    </>
  );
}

function CookieBar() {
  const [accepted, setAccepted] = useLocalStorage("ara.cookies", false);
  if (accepted) return null;
  return (
    <div className="fixed inset-x-0 bottom-3 z-50 mx-auto w-[95%] max-w-3xl overflow-hidden rounded-2xl border border-black/10 bg-white/90 p-3 shadow-xl backdrop-blur dark:bg-slate-900/90 dark:border-white/10">
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-700 dark:text-slate-300">Usamos cookies para mejorar tu experiencia. Al continuar aceptas nuestra <a className="underline" href="#">política</a>.</p>
        <div className="flex gap-2">
          <button className="rounded-full border border-black/10 px-4 py-2 text-[12px] uppercase tracking-wide text-slate-900 hover:bg-slate-50 dark:text-slate-100 dark:border-white/10 dark:hover:bg-white/10" onClick={() => setAccepted(true)}>Aceptar</button>
          <button className="rounded-full px-4 py-2 text-[12px] uppercase tracking-wide text-slate-600 hover:bg-black/5 dark:text-slate-400 dark:hover:bg-white/10" onClick={() => setAccepted(true)}>Rechazar</button>
        </div>
      </div>
    </div>
  );
}

/* ================================== Página (módulo) ================================== */
export default function StoreDemo() {
  /* Preferencias / accesibilidad */
  const [currency, setCurrency] = useLocalStorage("ara.currency", "MXN");
  const [dark, setDark] = useLocalStorage("ara.dark", false);
  const [reduceMotion, setReduceMotion] = useLocalStorage("ara.reduceMotion", false);
  const [largeText, setLargeText] = useLocalStorage("ara.largeText", false);

  /* Navegación */
  const sections = { home: "home", shop: "shop", collection: "collection", atelier: "atelier", editorial: "editorial", journal: "journal", stores: "stores", faq: "faq", contacto: "contacto" };
  const refs = Object.fromEntries(Object.values(sections).map((id) => [id, useRef(null)]));
  const scrollTo = (id) => refs[id]?.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  /* Carrito & wishlist */
  const [cart, setCart] = useLocalStorage("ara.cart", []);
  const cartCount = cart.reduce((a, b) => a + b.qty, 0);
  const [wishlist, setWishlist] = useLocalStorage("ara.wishlist", []);
  const wishlistSet = new Set(wishlist.map((w) => w.id));

  /* UI: drawers / modals */
  const [drawerCart, setDrawerCart] = useState(false);
  const [drawerWishlist, setDrawerWishlist] = useState(false);
  const [quickView, setQuickView] = useState(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [conciergeOpen, setConciergeOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  /* Handlers */
  function openByKey(key) {
    if (key === "cart") setDrawerCart(true);
    else if (key === "wishlist") setDrawerWishlist(true);
    else scrollTo(key);
  }
  function addToCart(product, opts = { size: product.sizes?.[0], color: product.colors?.[0], qty: 1 }) {
    const key = `${product.id}__${opts.size}__${opts.color}`;
    setCart((prev) => {
      const found = prev.find((x) => x.key === key);
      if (found) return prev.map((x) => (x.key === key ? { ...x, qty: Math.min(99, x.qty + (opts.qty || 1)) } : x));
      return [...prev, { key, id: product.id, name: product.name, img: product.images?.[0], priceMXN: product.priceMXN, size: opts.size, color: opts.color, qty: opts.qty || 1 }];
    });
  }
  function toggleWishlist(product) {
    setWishlist((prev) => (prev.some((p) => p.id === product.id) ? prev.filter((p) => p.id !== product.id) : [...prev, product]));
  }
  function cartQty(key, qty) { setCart((prev) => prev.map((x) => (x.key === key ? { ...x, qty: Math.max(1, Math.min(99, qty)) } : x))); }
  function cartRemove(key) { setCart((prev) => prev.filter((x) => x.key !== key)); }
  function cartClear() { setCart([]); }

  return (
    <div className={`relative p-0 sm:p-6 ${largeText ? "text-[17px]" : ""}`}>
      {/* Fondo pastel suave */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 opacity-80"
        style={{ background: "radial-gradient(40% 35% at 0% 0%, rgba(255,244,236,.9), transparent), radial-gradient(40% 35% at 100% 0%, rgba(240,240,255,.85), transparent), radial-gradient(55% 45% at 50% 100%, rgba(236,252,255,.8), transparent)" }} />

      <div className={`${dark ? "dark" : ""}`}>
        <ColorFrame>
          {/* Navbar */}
          <Navbar
            onNav={openByKey}
            cartCount={cartCount}
            wishlistCount={wishlist.length}
            currency={currency}
            setCurrency={setCurrency}
            dark={dark}
            setDark={setDark}
            setMobileOpen={setMobileOpen}
          />

          {/* Menú móvil */}
          <div className={`fixed inset-0 z-50 ${mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"} transition`}>
            <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
            <div className={`absolute left-0 top-0 h-full w-80 transform bg-white p-4 shadow-2xl transition-transform dark:bg-slate-950 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
              <div className="mb-4 flex items-center justify-between">
                <LogoARA />
                <button className="rounded-full p-2 hover:bg-black/5 dark:hover:bg-white/10" onClick={() => setMobileOpen(false)}><IconClose /></button>
              </div>
              <nav className="space-y-2">
                {["home","shop","collection","atelier","editorial","journal","stores","faq","contacto"].map((k) => (
                  <button key={k} onClick={() => { scrollTo(k); setMobileOpen(false); }} className="block w-full rounded-lg px-3 py-2 text-left text-sm text-slate-800 hover:bg-black/5 dark:text-slate-200 dark:hover:bg-white/10">{k.toUpperCase()}</button>
                ))}
              </nav>
              <div className="mt-6 space-y-2">
                <label className="block text-xs text-slate-500 dark:text-slate-400">Moneda</label>
                <select className="w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2 text-sm outline-none dark:border-white/20 dark:text-slate-100" value={currency} onChange={(e) => setCurrency(e.target.value)}>
                  <option>MXN</option><option>USD</option><option>EUR</option>
                </select>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button className="rounded-lg border border-black/10 px-3 py-2 text-sm dark:border-white/10" onClick={() => setDark((v) => !v)}>{dark ? "Claro" : "Oscuro"}</button>
                  <button className="rounded-lg border border-black/10 px-3 py-2 text-sm dark:border-white/10" onClick={() => setLargeText((v) => !v)}>{largeText ? "Texto normal" : "Texto grande"}</button>
                  <button className="col-span-2 rounded-lg border border-black/10 px-3 py-2 text-sm dark:border-white/10" onClick={() => setReduceMotion((v) => !v)}>{reduceMotion ? "Animaciones activas" : "Reducir movimiento"}</button>
                </div>
              </div>
            </div>
          </div>

          {/* Secciones */}
          <div ref={refs.home}><Hero onNav={scrollTo} reduceMotion={reduceMotion} /></div>
          <div ref={refs.shop}><ShopSlider
            products={STORE_PRODUCTS}
            onQuickView={setQuickView}
            onAdd={(p) => addToCart(p)}
            currency={currency}
            onWishlist={toggleWishlist}
            wishlistIds={wishlistSet}
          /></div>
          <div ref={refs.collection}><CollectionGrid onPreorder={() => setBookingOpen(true)} currency={currency} /></div>
          <div ref={refs.atelier}><Atelier onBook={() => setBookingOpen(true)} /></div>
          <div ref={refs.editorial}><Editorial /></div>
          <div ref={refs.journal}><Journal /></div>
          <div ref={refs.stores}><Stores /></div>
          <div ref={refs.faq}><FAQ /></div>
          <div ref={refs.contacto}><Newsletter onSaved={() => {}} /></div>
          <Footer />

          {/* Overlays */}
          {quickView && (
            <QuickViewModal
              product={quickView}
              currency={currency}
              onClose={() => setQuickView(null)}
              onAdd={(p, opts) => { addToCart(p, opts); setQuickView(null); setDrawerCart(true); }}
              onWishlist={(p) => toggleWishlist(p)}
              wishlisted={wishlistSet.has(quickView.id)}
            />
          )}

          <CartDrawer
            open={drawerCart}
            onClose={() => setDrawerCart(false)}
            items={cart}
            onQty={cartQty}
            onRemove={cartRemove}
            onClear={cartClear}
            currency={currency}
          />
          <WishlistDrawer
            open={drawerWishlist}
            onClose={() => setDrawerWishlist(false)}
            items={wishlist}
            onRemove={(id) => setWishlist((prev) => prev.filter((p) => p.id !== id))}
            onMoveToCart={(p) => { addToCart(p); setDrawerCart(true); }}
            currency={currency}
          />
          <BookingModal open={bookingOpen} onClose={() => setBookingOpen(false)} />
          <ConciergeWidget open={conciergeOpen} setOpen={setConciergeOpen} />
          <CookieBar />
        </ColorFrame>
      </div>
    </div>
  );
}
