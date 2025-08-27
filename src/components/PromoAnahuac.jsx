import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { GraduationCap, X } from "lucide-react";

/**
 * PROMO ANÁHUAC — “Obra de arte” edition
 *
 * Props:
 * - email: string                                  (default: "hola@rocketfox.dev")
 * - subject: string                                (default: "Descuento Anáhuac")
 * - ctaLabel: string                               (default: "Aplicar")
 * - storageKey: string                             (default: "rf-anahuac-hide")
 * - variant: "both" | "banner" | "ticket" | "modal"(default: "both")
 * - gradient: { from, via, to }                    (default: Anáhuac orange)
 * - rememberClose: boolean                         (default: false → siempre muestra al cargar)
 * - ribbonText: string                             (default: "Beneficio")
 * - headline: string                               (default: "Estudiantes Anáhuac")
 * - subcopy: string                                (default: "Descuento para estudiantes Anáhuac.")
 */

export default function PromoAnahuac({
  email = "hola@rocketfox.dev",
  subject = "Descuento Anáhuac",
  ctaLabel = "Aplicar",
  storageKey = "rf-anahuac-hide",
  variant = "both",
  gradient = { from: "#F28C00", via: "#ffba3c", to: "#ff9800" },
  rememberClose = false,
  ribbonText = "Beneficio",
  headline = "Estudiantes Anáhuac",
  subcopy = "Descuento para estudiantes Anáhuac.",
}) {
  const prefersReduced = useReducedMotion();
  const [show, setShow] = useState(true);

  // Si quieres que "cierre" persista, activa rememberClose
  useEffect(() => {
    if (!rememberClose) return;
    try {
      const saved = localStorage.getItem(storageKey);
      setShow(saved !== "1");
    } catch {}
  }, [rememberClose, storageKey]);

  useEffect(() => {
    if (!rememberClose) return;
    try {
      localStorage.setItem(storageKey, show ? "0" : "1");
    } catch {}
  }, [show, rememberClose, storageKey]);

  if (!show) return null;

  const mailto = `mailto:${email}?subject=${encodeURIComponent(subject)}`;
  const gradStyle = {
    backgroundImage: `linear-gradient(to bottom right, ${gradient.from}, ${gradient.via}, ${gradient.to})`,
  };

  /* ==============================
   * FX Helpers
   * ============================== */
  const Confetti = ({ count = 18, duration = 1.2 }) => {
    const pieces = useMemo(() => {
      const arr = [];
      for (let i = 0; i < count; i++) {
        arr.push({
          id: i,
          x: Math.random() * 100,
          delay: Math.random() * 0.6,
          rot: (Math.random() * 140 - 70).toFixed(0),
          size: 6 + Math.random() * 8,
        });
      }
      return arr;
    }, [count]);
    if (prefersReduced) return null;
    return (
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-visible">
        {pieces.map((p) => (
          <motion.span
            key={p.id}
            initial={{ y: -20, x: `${p.x}%`, rotate: 0, opacity: 0 }}
            animate={{ y: 40, rotate: parseInt(p.rot, 10), opacity: 1 }}
            transition={{ duration, delay: p.delay, ease: "easeOut" }}
            className="absolute top-0 block"
            style={{
              width: p.size,
              height: p.size * 0.4,
              borderRadius: 2,
              background:
                Math.random() > 0.5
                  ? "linear-gradient(90deg, #fff, rgba(255,255,255,.7))"
                  : "linear-gradient(90deg, rgba(255,255,255,.85), rgba(255,255,255,.35))",
              boxShadow: "0 0 10px rgba(255,255,255,.35)",
              left: 0,
            }}
          />
        ))}
      </div>
    );
  };

  const AuroraLayer = () => {
    if (prefersReduced) return null;
    return (
      <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden rounded-2xl">
        <motion.div
          className="absolute -top-24 -left-28 h-[26rem] w-[26rem] rounded-full blur-3xl opacity-30"
          style={{ background: `radial-gradient(closest-side, rgba(255,255,255,.45), transparent)` }}
          animate={{ x: [0, 18, -12, 0], y: [0, -12, 20, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute -bottom-20 -right-20 h-[24rem] w-[24rem] rounded-full blur-3xl opacity-25"
          style={{ background: `radial-gradient(closest-side, rgba(255,255,255,.35), transparent)` }}
          animate={{ x: [0, -14, 10, 0], y: [0, 16, -18, 0] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;utf8,\
          %3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2240%22 height=%2240%22 viewBox=%220 0 40 40%22%3E%3Cpath fill=%22rgba(255,255,255,0.06)%22 d=%22M0 39h40v1H0zM39 0v40h1V0z%22/%3E%3C/svg%3E')] opacity-30" />
      </div>
    );
  };

  const Sheen = () => (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
    >
      <motion.div
        initial={{ x: "-120%" }}
        animate={{ x: "120%" }}
        transition={{ duration: 2.2, ease: "easeInOut", repeat: Infinity, repeatDelay: 3 }}
        className="absolute top-0 h-full w-1/3 rotate-12"
        style={{
          background:
            "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,.25) 50%, rgba(255,255,255,0) 100%)",
          filter: "blur(6px)",
        }}
      />
    </div>
  );

  // CTA magnético (siguiendo el cursor)
  const MagneticCTA = ({ href, children, size = "sm" }) => {
    const ref = useRef(null);
    const onMove = (e) => {
      if (prefersReduced) return;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
      const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      el.style.transform = `translate(${dx * 6}px, ${dy * 6}px)`;
    };
    const reset = () => {
      if (!ref.current) return;
      ref.current.style.transform = "translate(0,0)";
    };
    return (
      <a href={href} className={`btn ${size === "sm" ? "btn-sm" : "btn-md"} bg-white text-[#F28C00] border-0 hover:brightness-105 relative overflow-hidden`}>
        <span
          ref={ref}
          onPointerMove={onMove}
          onPointerLeave={reset}
          className="inline-flex items-center gap-2"
        >
          {children}
        </span>
      </a>
    );
  };

  /* ==============================
   * Blocks
   * ============================== */
  const Shell = ({ children, className = "", style = {} }) => (
    <div
      className={`relative ${className} rounded-2xl text-white ring-1 ring-white/20 shadow-2xl`}
      style={{ ...gradStyle, ...style }}
    >
      <AuroraLayer />
      <Sheen />
      {children}
      {!prefersReduced && <Confetti />}
    </div>
  );

  // “Ticket” con perforaciones (CSS mask) + línea punteada
  const Ticket = () => {
    return (
      <div className="absolute right-4 top-4 z-40">
        <Shell
          className="flex items-center gap-3 px-4 py-3"
          style={{
            WebkitMaskImage:
              "radial-gradient(14px at 0 20px, transparent 98%, black) , radial-gradient(14px at 100% 20px, transparent 98%, black) , radial-gradient(14px at 0 calc(100% - 20px), transparent 98%, black) , radial-gradient(14px at 100% calc(100% - 20px), transparent 98%, black) , linear-gradient(black, black)",
            WebkitMaskComposite: "destination-out, destination-out, destination-out, destination-out, source-over",
            maskComposite: "exclude",
          }}
        >
          <div className="absolute inset-y-2 left-1/2 w-px border-l border-dashed border-white/50 opacity-60" aria-hidden />
          <div className="flex items-center gap-3 pr-3">
            <span className="inline-flex items-center gap-2 rounded-md bg-white/15 px-2 py-1 text-[11px] uppercase tracking-widest ring-1 ring-white/20">
              <span className="size-1.5 rounded-full bg-white/80" />
              {ribbonText}
            </span>
            <div className="mr-1">
              <div className="text-xs/4 opacity-90">{ribbonText}</div>
              <div className="text-sm font-semibold -mt-0.5">{headline}</div>
            </div>
          </div>
          <MagneticCTA href={mailto} size="sm">
            <GraduationCap className="h-4 w-4" />
            {ctaLabel}
          </MagneticCTA>
          <button
            className="btn btn-ghost btn-xs text-white/90 ml-2"
            onClick={() => setShow(false)}
            aria-label="Cerrar aviso"
          >
            <X className="h-4 w-4" />
          </button>
        </Shell>
      </div>
    );
  };

  const Banner = () => (
    <div className="md:hidden mx-auto max-w-7xl px-6">
      <motion.div
        initial={prefersReduced ? undefined : { y: -20, opacity: 0 }}
        animate={prefersReduced ? undefined : { y: 0, opacity: 1 }}
      >
        <Shell className="mt-3 flex items-center gap-3 px-4 py-3">
          <GraduationCap className="h-5 w-5 flex-none" />
          <p className="text-sm font-medium flex-1 text-white/95">
            {subcopy}
          </p>
          <MagneticCTA href={mailto} size="sm">
            <GraduationCap className="h-4 w-4" />
            {ctaLabel}
          </MagneticCTA>
          <button
            className="btn btn-ghost btn-sm text-white/90"
            onClick={() => setShow(false)}
            aria-label="Cerrar aviso"
          >
            <X className="h-4 w-4" />
          </button>
        </Shell>
      </motion.div>
    </div>
  );

  // BONUS: Modal precioso (opcional)
  const [openModal, setOpenModal] = useState(false);
  useEffect(() => {
    // abre modal a los 2s en desktop si variant === "modal"
    if (variant !== "modal" || prefersReduced) return;
    const t = setTimeout(() => setOpenModal(true), 1200);
    return () => clearTimeout(t);
  }, [variant, prefersReduced]);

  const Modal = () =>
    !openModal ? null : (
      <div className="fixed inset-0 z-[60] grid place-items-center p-6">
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setOpenModal(false)} />
        <motion.div
          initial={{ y: 18, opacity: 0, scale: 0.98 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="relative w-full max-w-lg"
        >
          <Shell className="px-6 py-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-white/20 p-2 ring-1 ring-white/30">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold leading-tight">{headline}</h3>
                <p className="text-sm text-white/90">{subcopy}</p>
              </div>
              <button
                className="btn btn-ghost btn-sm text-white/90 ml-auto"
                onClick={() => setOpenModal(false)}
                aria-label="Cerrar"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-5 flex items-center gap-3">
              <MagneticCTA href={mailto} size="md">
                <GraduationCap className="h-4 w-4" />
                {ctaLabel}
              </MagneticCTA>
              <button
                className="btn btn-ghost btn-md text-white/90"
                onClick={() => setOpenModal(false)}
              >
                Después
              </button>
            </div>
          </Shell>
        </motion.div>
      </div>
    );

  /* ==============================
   * Render
   * ============================== */
  return (
    <>
      {(variant === "both" || variant === "banner") && <Banner />}
      {(variant === "both" || variant === "ticket") && (
        <motion.div
          initial={prefersReduced ? undefined : { y: -20, opacity: 0, rotate: -4 }}
          animate={prefersReduced ? undefined : { y: 0, opacity: 1, rotate: 0 }}
          className="pointer-events-auto hidden md:block"
          role="status"
          aria-live="polite"
        >
          <Ticket />
        </motion.div>
      )}
      {variant === "modal" && <Modal />}
    </>
  );
}
