import React from "react";

/**
 * BrowserWindow
 * - No rompe el layout: siempre w-full + max-w controlable por prop.
 * - El contenido nunca empuja el ancho: overflow-x-auto en el body.
 *
 * Props:
 * - path: string mostrado en la barra.
 * - className: clases para el WRAPPER externo (márgenes, posicionamiento).
 * - cardClassName: clases extra para la tarjeta (bordes, sombras).
 * - maxW: tailwind max-width del wrapper (p.ej. "max-w-xl", "max-w-lg", etc.)
 * - bodyClassName: clases extra para el contenedor del contenido.
 */
export default function BrowserWindow({
  children,
  path = "/src/components/HeroRocketFox.jsx",
  className = "",
  cardClassName = "",
  maxW = "max-w-xl",          // <-- controla el ancho máximo
  bodyClassName = "",
}) {
  return (
    <div className={`w-full ${maxW} ${className}`}>
      <div
        className={`card glass w-full overflow-hidden border border-base-300/70 dark:border-white/10 shadow-2xl ${cardClassName}`}
        role="group"
        aria-label="Ventana de código"
      >
        {/* Header */}
        <div className="flex items-center justify-between rounded-t-2xl border-b border-base-300/60 dark:border-white/10 bg-base-200/70 px-4 py-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-3 w-3 rounded-full bg-error/80" />
            <span className="h-3 w-3 rounded-full bg-warning/80" />
            <span className="h-3 w-3 rounded-full bg-success/80" />
          </div>
          <div
            className="text-xs text-base-content/70 dark:text-neutral-content/70 truncate max-w-[60%]"
            title={path}
          >
            {path}
          </div>
        </div>

        {/* Body: evita que el contenido ensanche, permite scroll horizontal si hace falta */}
        <div className={`w-full max-w-full min-w-0 overflow-x-auto ${bodyClassName}`}>
          {children}
        </div>
      </div>
    </div>
  );
}
