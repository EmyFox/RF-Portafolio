// PromoAnahuac.jsx — v3.7 “micro dock — glow edge + frosted glass”
// Mejora visual sin ciclos: solo animación de entrada.
// Cambios clave vs v3.6:
// - Borde degradado (glow edge) con leve resplandor y contorno elegante.
// - Vidrio esmerilado más realista + capas decorativas sutiles (radiales estáticas).
// - Tipografía y jerarquía refinadas (mejor legibilidad y truncado fino).
// - Botón de cierre con foco accesible y micro-hover.
// - Mantiene API pública y variantes (inline/pill/dock/fixed).
// - Sin CTA, sin animaciones cíclicas.

import React, { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

export default function PromoAnahuac({
  // Persistencia
  storageKey = "rf-anahuac-mini-hide",
  rememberClose = false,
  // Layout
  variant = "dock", // "inline" | "pill" | "dock" | "fixed"
  align = "stretch",
  stickyWithin = true, // ideal en columna derecha
  positionDesktop = "top-right",
  size = "tiny", // "tiny" | "micro"
  density = "compact", // "compact" | "cozy"
  // Visual
  palette = "brand", // "brand" | "nord" | "custom"
  gradient = { from: "#F28C00", via: "#FFB84A", to: "#C86D00" },
  ribbonText = "BENEFICIO",
  headline = "Estudiantes Anáhuac",
  subcopy = "Descuento para estudiantes Anáhuac.",
  logoUrl = "https://www.anahuac.mx/veracruz/matrix/logomain-2022m.png",
  tone = "auto", // "auto" | "light" | "dark"
  elevation = 1, // 0..2
  className = "",
}) {
  const prefersReduced = useReducedMotion();
  const [show, setShow] = useState(true);
// Detectar tema DaisyUI para forzar texto blanco en modo cupcake
const [isCupcake, setIsCupcake] = useState(false);
useEffect(() => {
  const getTheme = () => (typeof document !== 'undefined' ? (document.documentElement.getAttribute('data-theme') || '').toLowerCase() : '');
  setIsCupcake(getTheme().includes('cupcake'));
  if (typeof MutationObserver !== 'undefined') {
    const obs = new MutationObserver(() => setIsCupcake(getTheme().includes('cupcake')));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }
  return;
}, []);

  // Persistencia cierre
  useEffect(() => {
    if (!rememberClose) return;
    try {
      setShow(localStorage.getItem(storageKey) !== "1");
    } catch {}
  }, [rememberClose, storageKey]);
  useEffect(() => {
    if (!rememberClose) return;
    try {
      localStorage.setItem(storageKey, show ? "0" : "1");
    } catch {}
  }, [show, rememberClose, storageKey]);

  if (!show) return null;

  // Paletas
  const brandGrad = { from: "#F28C00", via: "#FFB84A", to: "#C86D00" };
  const nordGrad = { from: "#88C0D0", via: "#81A1C1", to: "#5E81AC" };
  const grad = palette === "nord" ? nordGrad : palette === "custom" ? gradient : brandGrad;

  // Estilos de fondo principal
  const gCSS = useMemo(
    () => ({
      backgroundImage: `linear-gradient(135deg, ${grad.from}, ${grad.via}, ${grad.to})`,
    }),
    [grad]
  );

  // Capa decorativa estática (sin loops): suaves radiales para dar volumen
  const decoCSS = {
    backgroundImage:
      "radial-gradient(1200px 200px at -10% -40%, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 60%)," +
      "radial-gradient(800px 180px at 110% 140%, rgba(0,0,0,0.18) 0%, rgba(0,0,0,0) 60%)",
  };

  // Posición fija
  const cornerClasses = useMemo(() => {
    switch (positionDesktop) {
      case "bottom-right":
        return "bottom-3 right-3";
      case "top-left":
        return "top-3 left-3";
      case "bottom-left":
        return "bottom-3 left-3";
      default:
        return "top-3 right-3";
    }
  }, [positionDesktop]);

  // Tonos y elevación
  const toneClass = (t) => {
    const base = "backdrop-blur-md ring-1 ring-white/10";
    const forceWhite = isCupcake ? "text-white" : "";
    if (t === "light") return `bg-white/92 ${forceWhite || "text-neutral-900"} ${base}`;
    if (t === "dark")  return `bg-neutral-900/86 text-white ${base}`;
    return `bg-base-100/92 ${forceWhite || "text-base-content"} dark:bg-neutral-900/86 dark:text-white ${base}`;
  };
  const elev = (n) =>
    n <= 0
      ? "shadow-none"
      : n === 1
      ? "shadow-[0_6px_18px_rgba(0,0,0,.16)]"
      : "shadow-[0_12px_30px_rgba(0,0,0,.24)]";

  // Tamaños / densidad
  const denseY = density === "cozy" ? 0 : 0; // (hook por si quieres variar más)
  const hPad = size === "tiny" ? `py-[6px]` : `py-[7px]`;
  const wPad = size === "tiny" ? `px-3` : `px-3.5`;
  const textBase = size === "tiny" ? "text-[12px]" : "text-[13px]";
  const logoH = size === "tiny" ? "h-3.5" : "h-4";

  const srId = "promo-anahuac-subcopy";

  const LogoChip = () => (
    <span
      className={`inline-flex items-center gap-2 rounded-md bg-white/12 ${
        size === "tiny" ? "px-2 py-1" : "px-2.5 py-1"
      } ring-1 ring-white/15`}
    >
      <span className="inline-flex items-center justify-center rounded-[6px] bg-white p-1 ring-1 ring-white/60 shadow-sm">
        <img
          src={logoUrl}
          alt="Logo Anáhuac"
          className={`${logoH} w-auto object-contain`}
          loading="lazy"
          decoding="async"
        />
      </span>
      <span className={`uppercase tracking-widest ${size === "tiny" ? "text-[10px]" : "text-[11px]"}`}>
        {ribbonText}
      </span>
    </span>
  );

  // Contenedor con borde degradado (glow edge)
  const GlowEdge = ({ children }) => (
    <div
      className="relative p-[1px] rounded-[14px]"
      style={{
        backgroundImage: `linear-gradient(135deg, ${grad.from}, ${grad.via}, ${grad.to})`,
      }}
    >
      {/* Sombra exterior muy sutil del borde */}
      <div className="pointer-events-none absolute inset-0 rounded-[14px] blur-[8px] opacity-[.35]" style={gCSS} />
      <div className={`relative rounded-[13px] ${toneClass(tone)} ${elev(elevation)} overflow-hidden`}>{children}</div>
    </div>
  );

  // --- Inline (solo animación de entrada) ---
  const Inline = () => (
    <motion.div
      initial={prefersReduced ? undefined : { y: 10, opacity: 0 }}
      animate={prefersReduced ? undefined : { y: 0, opacity: 1 }}
      transition={{ duration: 0.38, ease: "easeOut" }}
      className={`relative ${stickyWithin ? "md:sticky md:top-6" : ""}`}
      role="status"
      aria-live="polite"
      aria-describedby={subcopy ? srId : undefined}
    >
      <div
        className={`relative w-full ${
          align === "left"
            ? "justify-start"
            : align === "center"
            ? "justify-center"
            : align === "right"
            ? "justify-end"
            : "justify-stretch"
        } flex`}
      >
        <div className={`${align === "stretch" ? "w-full" : "w-auto"}`}>
          <GlowEdge>
            {/* Capa decorativa fija (sin loops) */}
            <div className="absolute inset-0 opacity-[.9]" style={gCSS} />
            <div className="absolute inset-0 pointer-events-none" style={decoCSS} />

            <div className={`relative flex items-center gap-2 ${wPad} ${hPad} ${textBase}`}>
              <LogoChip />
              <div className="ml-1 mr-1 min-w-0 leading-snug">
                <div className={`${size === "tiny" ? "text-[10px]" : "text-[11px]"} opacity-85`}>Beneficio</div>
                <div className="font-semibold leading-tight truncate [text-wrap:balance]">
                  {headline}
                </div>
                {subcopy && (
                  <div id={srId} className={`${size === "tiny" ? "hidden" : "text-[11px]"} opacity-80 truncate`}>
                    {subcopy}
                  </div>
                )}
              </div>
              
            </div>
          </GlowEdge>
        </div>
      </div>
    </motion.div>
  );

  // --- Pill ---
  const Pill = () => (
    <motion.div
      initial={prefersReduced ? undefined : { y: 8, opacity: 0 }}
      animate={prefersReduced ? undefined : { y: 0, opacity: 1 }}
      transition={{ duration: 0.32, ease: "easeOut" }}
      className={`inline-flex items-center gap-2 ${wPad} ${hPad} ${textBase} text-white ring-1 ring-white/15 shadow-md rounded-full relative overflow-hidden`}
      style={gCSS}
      role="status"
      aria-live="polite"
    >
      <div className="absolute inset-0 pointer-events-none" style={decoCSS} />
      <img src={logoUrl} alt="" className={`${logoH} w-4 rounded bg-white p-0.5 ring-1 ring-white/60 shadow-sm`} />
      <span className="font-semibold truncate">{headline}</span>
      
    </motion.div>
  );

  // --- Dock (wrapper del inline) con MÁS ESPACIO bajo la consola ---
  const Dock = () => (
    <div className={`${stickyWithin ? "md:sticky md:top-6" : ""} mt-8 md:mt-12 lg:mt-16`}>
      <Inline />
    </div>
  );

  // --- Fixed ---
  const Fixed = () => (
    <div className={`fixed z-40 hidden md:block ${cornerClasses}`}>
      <Inline />
    </div>
  );

  return (
    <div className={className} style={{ isolation: "isolate" }}>
      {variant === "inline" && <Inline />}
      {variant === "pill" && <Pill />}
      {variant === "dock" && <Dock />}
      {variant === "fixed" && <Fixed />}
    </div>
  );
}
