import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";

/**
 * PromoAnahuac — Brand-first, sin perforaciones (clean pill)
 *
 * Props:
 * - email, subject, ctaLabel, storageKey, variant ("both" | "banner" | "ticket"), gradient, rememberClose
 * - ribbonText, headline, subcopy
 * - logoUrl: URL del logo Anáhuac (default: el que nos pasaste)
 */

export default function PromoAnahuac({
  email = "hola@rocketfox.dev",
  subject = "Descuento Anáhuac",
  ctaLabel = "APLICAR",
  storageKey = "rf-anahuac-hide",
  variant = "both",
  gradient = { from: "#F28C00", via: "#ffba3c", to: "#c86d00" }, // acorde al logo
  rememberClose = false,
  ribbonText = "BENEFICIO",
  headline = "Estudiantes Anáhuac",
  subcopy = "Descuento para estudiantes Anáhuac.",
  logoUrl = "https://www.anahuac.mx/veracruz/matrix/logomain-2022m.png",
}) {
  const prefersReduced = useReducedMotion();

  // visibilidad (si rememberClose = true, persistimos)
  const [show, setShow] = useState(true);
  useEffect(() => {
    if (!rememberClose) return;
    try { setShow(localStorage.getItem(storageKey) !== "1"); } catch {}
  }, [rememberClose, storageKey]);
  useEffect(() => {
    if (!rememberClose) return;
    try { localStorage.setItem(storageKey, show ? "0" : "1"); } catch {}
  }, [show, rememberClose, storageKey]);
  if (!show) return null;

  const mailto = `mailto:${email}?subject=${encodeURIComponent(subject)}`;

  /* ============== FX helpers ============== */
  // HUD removed: Particles/auroras disabled per request
  const Particles = () => null;

  const MagneticCTA = ({ href, children, size = "sm" }) => {
    const ref = useRef(null);
    const onMove = (e) => {
      if (prefersReduced) return;
      const el = ref.current; if (!el) return;
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
      const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      el.style.transform = `translate(${dx * 6}px, ${dy * 6}px)`;
    };
    const reset = () => { if (ref.current) ref.current.style.transform = "translate(0,0)"; };
    return (
      <a href={href} className={`btn ${size === "sm" ? "btn-sm" : "btn-md"} bg-white text-[#F28C00] border-0 hover:brightness-105 relative overflow-hidden`}>
        <span ref={ref} onPointerMove={onMove} onPointerLeave={reset} className="inline-flex items-center gap-2">
          {children}
        </span>
      </a>
    );
  };

  /* ============== Banner (móvil) ============== */
  const Banner = () => (
    <div className="md:hidden mx-auto max-w-7xl px-6">
      <motion.div
        initial={prefersReduced ? undefined : { y: -18, opacity: 0 }}
        animate={prefersReduced ? undefined : { y: 0, opacity: 1 }}
      >
        <div
          role="status" aria-live="polite"
          className="relative mt-3 flex items-center gap-3 rounded-2xl px-4 py-3 text-white ring-1 ring-white/15 shadow-2xl overflow-hidden"
          style={{ backgroundImage: `linear-gradient(135deg, ${gradient.from}, ${gradient.via}, ${gradient.to})` }}
        >
          {/* auroras + sheen */}
          {/* HUD removed */}

          {/* logo chip (blanco) + ribbon */}
          <span className="inline-flex items-center gap-2 rounded-md bg-white/12 px-2.5 py-1 text-[11px] uppercase tracking-widest ring-1 ring-white/20">
            <span className="inline-flex items-center justify-center bg-white rounded-[6px] p-1 ring-1 ring-white/60">
              <img src={logoUrl} alt="Logo Anáhuac" className="h-4 w-auto object-contain" />
            </span>
            {ribbonText}
          </span>

          <div className="ml-2 mr-auto">
            <div className="text-xs/4 opacity-90">Beneficio</div>
            <div className="text-sm font-semibold -mt-0.5">{headline}</div>
          </div>

          {/* CTA removed per request */}
          <button className="btn btn-ghost btn-sm text-white/90" onClick={() => setShow(false)} aria-label="Cerrar aviso">
            <X className="h-4 w-4" />
          </button>
        </div>
      </motion.div>
    </div>
  );

  /* ============== Ticket (desktop) — sin perforaciones ============== */
  const Ticket = () => {
    const ref = useRef(null);

    // parallax leve según cursor
    useEffect(() => {
      if (prefersReduced) return;
      const el = ref.current; if (!el) return;
      const onMove = (e) => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        el.style.transform = `translateZ(0) rotateX(${dy * -4}deg) rotateY(${dx * 6}deg)`;
      };
      const reset = () => { el.style.transform = "rotateX(0deg) rotateY(0deg)"; };
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", reset);
      return () => { el.removeEventListener("pointermove", onMove); el.removeEventListener("pointerleave", reset); };
    }, [prefersReduced]);

    return (
      <div className="absolute right-4 top-4 z-40">
        <motion.div
          ref={ref}
          initial={prefersReduced ? undefined : { y: -18, opacity: 0, rotate: -3 }}
          animate={prefersReduced ? undefined : { y: 0, opacity: 1, rotate: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative isolate flex items-center gap-3 rounded-full px-4 py-3 text-white ring-1 ring-white/15 shadow-2xl overflow-hidden"
          style={{ backgroundImage: `linear-gradient(135deg, ${gradient.from}, ${gradient.via}, ${gradient.to})` }}
          role="status"
          aria-live="polite"
        >
          {/* auroras + sheen + partículas */}
          {/* HUD removed */}

          {/* chip de logo con fondo blanco (sin texto 'Anáhuac') */}
          <span className="inline-flex items-center gap-2 rounded-md bg-white/12 px-2.5 py-1 ring-1 ring-white/20">
            <span className="inline-flex items-center justify-center bg-white rounded-[6px] p-1 ring-1 ring-white/60">
              <img src={logoUrl} alt="Logo Anáhuac" className="h-4 w-auto object-contain" />
            </span>
            <span className="text-[11px] uppercase tracking-widest">{ribbonText}</span>
          </span>

          {/* copy */}
          <div className="ml-2 mr-2">
            <div className="text-xs/4 opacity-90">Beneficio</div>
            <div className="text-sm font-semibold -mt-0.5">{headline}</div>
          </div>

          {/* divider punteado sutil */}
          <div className="h-7 w-px border-l border-dashed border-white/70 opacity-80" aria-hidden />

          {/* CTA removed per request */}

          {/* cerrar */}
          <button
            className="btn btn-ghost btn-xs text-white/90 ml-1"
            onClick={() => setShow(false)}
            aria-label="Cerrar aviso"
            title="Cerrar"
          >
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      </div>
    );
  };

  /* ============== Render ============== */
  return (
    <>
      {(variant === "both" || variant === "banner") && <Banner />}
      {(variant === "both" || variant === "ticket") && (
        <div className="hidden md:block"><Ticket /></div>
      )}
    </>
  );
}
