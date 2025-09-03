// PromoAnahuac.jsx — v3.6 “micro dock — solo animación de entrada, sin ciclos, +más separación”
// Cambios:
// - Sin animaciones cíclicas (no sheen, no progreso, no colapso inteligente).
// - Solo animación de ENTRADA al montar la página (initial → animate).
// - Más separación respecto a la consola cuando está dockeado (mt-8 md:mt-12 lg:mt-16).
// - Compacto, sobrio y sin botón CTA.
// Mantiene el nombre: export default PromoAnahuac.

import React, { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";

export default function PromoAnahuac({
  // Persistencia
  storageKey = "rf-anahuac-mini-hide",
  rememberClose = false,
  // Layout
  variant = "dock",            // "inline" | "pill" | "dock" | "fixed"
  align = "stretch",
  stickyWithin = true,         // ideal en columna derecha
  positionDesktop = "top-right",
  size = "tiny",               // "tiny" | "micro"
  density = "compact",         // "compact" | "cozy"
  // Visual
  palette = "brand",           // "brand" | "nord" | "custom"
  gradient = { from: "#F28C00", via: "#FFB84A", to: "#C86D00" },
  ribbonText = "BENEFICIO",
  headline = "Estudiantes Anáhuac",
  subcopy = "Descuento para estudiantes Anáhuac.",
  logoUrl = "https://www.anahuac.mx/veracruz/matrix/logomain-2022m.png",
  tone = "auto",               // "auto" | "light" | "dark"
  elevation = 1,               // 0..2
  className = "",
}) {
  const prefersReduced = useReducedMotion();
  const [show, setShow] = useState(true);

  // Persistencia cierre
  useEffect(() => {
    if (!rememberClose) return;
    try { setShow(localStorage.getItem(storageKey) !== "1"); } catch {}
  }, [rememberClose, storageKey]);
  useEffect(() => {
    if (!rememberClose) return;
    try { localStorage.setItem(storageKey, show ? "0" : "1"); } catch {}
  }, [show, rememberClose, storageKey]);

  if (!show) return null;

  // Colors
  const brandGrad = { from: "#F28C00", via: "#FFB84A", to: "#C86D00" };
  const nordGrad  = { from: "#88C0D0", via: "#81A1C1", to: "#5E81AC" };
  const grad = palette === "nord" ? nordGrad : palette === "custom" ? gradient : brandGrad;

  const gCSS = useMemo(() => ({
    backgroundImage: `linear-gradient(135deg, ${grad.from}, ${grad.via}, ${grad.to})`,
  }), [grad]);

  const cornerClasses = useMemo(() => {
    switch (positionDesktop) {
      case "bottom-right": return "bottom-3 right-3";
      case "top-left":    return "top-3 left-3";
      case "bottom-left": return "bottom-3 left-3";
      default:            return "top-3 right-3";
    }
  }, [positionDesktop]);

  const toneClass = (t) => {
    const base = "backdrop-blur-md ring-1 ring-white/10";
    if (t === "light") return `bg-white/92 text-neutral-900 ${base}`;
    if (t === "dark")  return `bg-neutral-900/86 text-white ${base}`;
    return `bg-base-100/92 text-base-content dark:bg-neutral-900/86 dark:text-white ${base}`;
  };
  const elev = (n) => n <= 0 ? "shadow-none" : n === 1 ? "shadow-[0_6px_16px_rgba(0,0,0,.18)]" : "shadow-[0_10px_24px_rgba(0,0,0,.24)]";

  // Sizes
  const hPad = size === "tiny" ? "py-1.5" : "py-2";
  const wPad = size === "tiny" ? "px-2.5" : "px-3";
  const textBase = size === "tiny" ? "text-[12px]" : "text-[13px]";
  const logoW = size === "tiny" ? "h-3.5" : "h-4";

  const LogoChip = () => (
    <span className={`inline-flex items-center gap-2 rounded-md bg-white/12 ${size==="tiny"?"px-2 py-1":"px-2.5 py-1"} ring-1 ring-white/15`}>
      <span className="inline-flex items-center justify-center bg-white rounded-[6px] p-1 ring-1 ring-white/60">
        <img src={logoUrl} alt="Logo Anáhuac" className={`${logoW} w-auto object-contain`} loading="lazy" decoding="async" />
      </span>
      <span className={`uppercase tracking-widest ${size==="tiny"?"text-[10px]":"text-[11px]"}`}>{ribbonText}</span>
    </span>
  );

  // --- Inline micro (solo animación de entrada) ---
  const Inline = () => (
    <motion.div
      initial={prefersReduced ? undefined : { y: 8, opacity: 0 }}
      animate={prefersReduced ? undefined : { y: 0, opacity: 1 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={`relative ${stickyWithin ? "md:sticky md:top-6" : ""}`}
    >
      <div className={`relative w-full ${align==="left"?"justify-start":align==="center"?"justify-center":align==="right"?"justify-end":"justify-stretch"} flex`}>
        <div className={`${align==="stretch"?"w-full":"w-auto"}`}>
          <div className={`relative isolate ${toneClass(tone)} ${elev(elevation)} overflow-hidden rounded-xl`}>
            <div
              className={`flex items-center gap-2 ${wPad} ${hPad} ${textBase}`}
              style={gCSS}
              role="status"
              aria-live="polite"
            >
              <LogoChip />
              <div className="ml-1 mr-1 min-w-0">
                <div className={`${size==="tiny"?"text-[10px]":"text-[11px]"} opacity-90`}>Beneficio</div>
                <div className="font-semibold leading-tight truncate">{headline}</div>
                {subcopy && <div className={`${size==="tiny"?"hidden":"text-[11px]"} opacity-85 truncate`}>{subcopy}</div>}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {/* Sin CTA */}
                <button
                  className={`inline-flex items-center justify-center rounded-md hover:bg-black/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${size==="tiny"?"h-7 w-7":"h-8 w-8"}`}
                  onClick={() => setShow(false)}
                  aria-label="Cerrar aviso"
                  title="Cerrar"
                >
                  <X className={`${size==="tiny"?"h-4 w-4":"h-4 w-4"}`} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );

  const Pill = () => (
    <motion.div
      initial={prefersReduced ? undefined : { y: 8, opacity: 0 }}
      animate={prefersReduced ? undefined : { y: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
      className={`inline-flex items-center gap-2 rounded-full ${wPad} ${hPad} ${textBase} text-white ring-1 ring-white/15 shadow-md`}
      style={gCSS}
      role="status"
    >
      <img src={logoUrl} alt="" className={`${logoW} w-4 rounded bg-white p-0.5`} />
      <span className="font-semibold truncate">{headline}</span>
      {/* Sin CTA */}
      <button className="ml-0.5 inline-flex h-7 w-7 items-center justify-center rounded-md hover:bg-black/10" onClick={() => setShow(false)} aria-label="Cerrar">
        <X className="h-4 w-4" />
      </button>
    </motion.div>
  );

  // --- Dock (wrapper del inline) con AÚN MÁS ESPACIO bajo la consola ---
  const Dock = () => (
    <div className={`${stickyWithin?"md:sticky md:top-6":""} mt-8 md:mt-12 lg:mt-16`}>
      <Inline />
    </div>
  );

  const Fixed = () => (
    <div className={`fixed z-40 hidden md:block ${cornerClasses}`}>
      <Inline />
    </div>
  );

  return (
    <div className={className}>
      {variant === "inline" && <Inline />}
      {variant === "pill"   && <Pill />}
      {variant === "dock"   && <Dock />}
      {variant === "fixed"  && <Fixed />}
    </div>
  );
}
