import React from "react";
import { FaGithub, FaLinkedin } from "react-icons/fa";

export default function Footer() {
  const year = new Date().getFullYear();

  const nav = [
    { href: "#services", label: "Servicios" },
    { href: "#projects", label: "Proyectos" },
    { href: "#clients", label: "Clientes" },
    { href: "#about", label: "Nosotros" },
  ];

  const legal = [
    { href: "#privacy", label: "Privacidad" },
    { href: "#terms", label: "Términos" },
  ];

  return (
    <footer
      aria-label="Pie de página"
      className="
        relative mt-16
        border-t border-base-300/70 dark:border-white/10
        bg-base-200/90 dark:bg-base-200/60
        backdrop-blur
        supports-[backdrop-filter]:bg-base-200/80
        dark:supports-[backdrop-filter]:bg-base-200/40
      "
    >
      {/* Glow line */}
      <div className="pointer-events-none absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

      <div className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-3">
            <a href="#home" className="inline-flex items-center gap-2" aria-label="RocketFox — inicio">
              <span className="inline-grid h-9 w-9 place-items-center rounded-full bg-base-100 ring-1 ring-base-300/70 dark:ring-white/10">
                {/* simple rocket glyph */}
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden className="opacity-80">
                  <path
                    d="M14.5 3C10 5 7 9 6 13l-2.5 2.5a2 2 0 0 0 2.8 2.8L9 16c4-1 8-4 10-8 0 0-2-4-4.5-5z"
                    className="fill-primary/80"
                  />
                  <path
                    d="M7 17l-3 3"
                    className="stroke-secondary/60"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              <span className="text-lg font-extrabold tracking-tight">
                <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                  ROCKETFOX
                </span>
              </span>
            </a>

            <p className="text-sm rf-muted">
              Ingeniería frontend para productos digitales: rendimiento, accesibilidad y escala.
            </p>

            {/* Dedicatoria discreta */}
            <div className="text-xs rf-subtle">
              Hecho con{" "}
              <span className="tooltip tooltip-top" data-tip="Te amo Ari">
                <span aria-hidden className="select-none transition-opacity hover:opacity-80">♥</span>
              </span>
              <span className="sr-only">Te amo Ari</span>
            </div>
          </div>

          {/* Navegación */}
          <nav className="space-y-3">
            <h3 className="text-sm font-semibold text-base-content/85 tracking-wide">Navegación</h3>
            <ul className="space-y-2">
              {nav.map((i) => (
                <li key={i.href}>
                  <a
                    href={i.href}
                    className="text-sm rf-subtle transition-colors hover:text-base-content"
                  >
                    {i.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contacto */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-base-content/85 tracking-wide">Contacto</h3>
            <ul className="space-y-2">
              <li>
                <a
                  href="mailto:hola@rocketfox.dev"
                  className="text-sm rf-subtle transition-colors hover:text-base-content"
                >
                  hola@rocketfox.dev
                </a>
              </li>
              <li className="flex items-center gap-2">
                <a
                  href="https://github.com/rocketfox"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm rf-subtle transition-colors hover:text-base-content"
                  aria-label="GitHub"
                >
                  <FaGithub className="h-4 w-4" /> GitHub
                </a>
              </li>
              <li className="flex items-center gap-2">
                <a
                  href="https://linkedin.com/in/rocketfox"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-sm rf-subtle transition-colors hover:text-base-content"
                  aria-label="LinkedIn"
                >
                  <FaLinkedin className="h-4 w-4" /> LinkedIn
                </a>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-base-content/85 tracking-wide">Legal</h3>
            <ul className="space-y-2">
              {legal.map((i) => (
                <li key={i.href}>
                  <a
                    href={i.href}
                    className="text-sm rf-subtle transition-colors hover:text-base-content"
                  >
                    {i.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-base-300/70 dark:border-white/10 pt-4 text-sm rf-subtle md:flex-row">
          <div>© {year} RocketFox — Portafolio</div>
          <a href="#home" className="btn btn-ghost btn-xs">Volver arriba</a>
        </div>
      </div>
    </footer>
  );
}
