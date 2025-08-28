import React, { useEffect, useMemo, useState } from "react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { FiMenu, FiX, FiSun, FiMoon } from "react-icons/fi";

const normalizeTheme = (name) => {
  if (!name) return "dark";
  const key = name.toLowerCase().replace(/[\s_-]+/g, "");
  return key === "cupcake" ? "cupcake" : "dark";
};

export default function Navbar() {
  const [open, setOpen] = useState(false);
  // 'dark' | 'cupcake'
  const [theme, setTheme] = useState("dark");

  // Aplica tema en <html> (daisyUI) + clase 'dark' (Tailwind)
  const applyTheme = (modeRaw) => {
    const mode = normalizeTheme(modeRaw);
    const root = document.documentElement;
    root.setAttribute("data-theme", mode);
    root.classList.toggle("dark", mode === "dark");
  };

  const getInitialTheme = () => {
    try {
      const stored = normalizeTheme(localStorage.getItem("rf-theme"));
      if (stored === "dark" || stored === "cupcake") return stored;
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      return prefersDark ? "dark" : "cupcake";
    } catch {
      return "dark";
    }
  };

  // init
  useEffect(() => {
    const initial = getInitialTheme();
    setTheme(initial);
    applyTheme(initial);
  }, []);

  // persist + apply on change
  useEffect(() => {
    try { localStorage.setItem("rf-theme", theme); } catch {}
    applyTheme(theme);
  }, [theme]);

  // sync entre pestañas
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === "rf-theme") {
        const val = normalizeTheme(e.newValue);
        if (val === "dark" || val === "cupcake") setTheme(val);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const toggleTheme = () => setTheme((t) => (normalizeTheme(t) === "dark" ? "cupcake" : "dark"));

  const nav = useMemo(
    () => [
      { href: "#services", label: "Servicios" },
      { href: "#projects", label: "Proyectos" },
      { href: "#clients", label: "Clientes" },
      { href: "#about", label: "Nosotros" },
    ],
    []
  );

  // Fondo con más opacidad en claro para no "lavar" el texto
  const shell =
    normalizeTheme(theme) === "cupcake"
      ? "bg-base-200/90 backdrop-blur supports-[backdrop-filter]:bg-base-200/80"
      : "bg-base-200/60 backdrop-blur supports-[backdrop-filter]:bg-base-200/40";

  const linkBase = "nav-link group"; // clase utilitaria que definimos abajo en CSS
  const underline =
    "after:absolute after:left-0 after:-bottom-0.5 after:h-0.5 after:w-0 after:bg-gradient-to-r after:from-primary after:via-secondary after:to-accent after:transition-all after:duration-300 group-hover:after:w-full";

  return (
    <nav className={`sticky top-0 z-50 border-b border-white/10 ${shell}`}>
      {/* Skip link */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 btn btn-sm btn-primary"
      >
        Saltar al contenido
      </a>

      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 md:px-6">
        {/* Brand */}
        <div className="flex items-center gap-2 py-3">
          <a
            href="#home"
            className="btn btn-ghost px-2 text-lg md:text-xl font-black tracking-tight"
            aria-label="RocketFox — Inicio"
          >
            <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
              ROCKETFOX
            </span>
          </a>
        </div>

        {/* Desktop menu */}
        <div className="hidden lg:flex items-center gap-1">
          <ul className="menu menu-horizontal px-1">
            {nav.map((item) => (
              <li key={item.href}>
                <a href={item.href} className={`${linkBase} ${underline}`}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="mx-2 hidden nav-divider lg:block" />

          <a href="mailto:hola@rocketfox.dev" className="btn btn-primary btn-sm normal-case">
            Contacto
          </a>

          <a
            className="btn btn-ghost btn-sm"
            href="https://github.com/rocketfox"
            aria-label="GitHub"
            target="_blank"
            rel="noreferrer"
            title="GitHub"
          >
            <FaGithub className="h-5 w-5" />
          </a>
          <a
            className="btn btn-ghost btn-sm"
            href="https://linkedin.com/in/rocketfox"
            aria-label="LinkedIn"
            target="_blank"
            rel="noreferrer"
            title="LinkedIn"
          >
            <FaLinkedin className="h-5 w-5" />
          </a>

          <button
            className="btn btn-ghost btn-sm"
            onClick={toggleTheme}
            aria-label="Cambiar tema"
            aria-pressed={normalizeTheme(theme) !== "dark"}
            title={`Cambiar a ${normalizeTheme(theme) === "dark" ? "cupcake" : "oscuro"}`}
          >
            {normalizeTheme(theme) === "dark" ? (
              <FiSun className="h-5 w-5" />
            ) : (
              <FiMoon className="h-5 w-5" />
            )}
          </button>
        </div>

        {/* Mobile toggler */}
        <button
          className="btn btn-ghost lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Abrir menú"
          aria-expanded={open}
        >
          {open ? <FiX className="h-5 w-5" /> : <FiMenu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile dropdown */}
      <div
        className={`lg:hidden overflow-hidden border-t border-white/10 transition-[max-height] duration-300 ${
          open ? "max-h-96" : "max-h-0"
        } ${shell}`}
      >
        <ul className="menu p-3">
          {nav.map((item) => (
            <li key={item.href}>
              <a href={item.href} onClick={() => setOpen(false)} className="nav-link">
                {item.label}
              </a>
            </li>
          ))}
          <li className="mt-2">
            <a
              href="mailto:hola@rocketfox.dev"
              className="btn btn-primary btn-block"
              onClick={() => setOpen(false)}
            >
              Contacto
            </a>
          </li>
          <li className="mt-2 flex gap-2">
            <a
              className="btn btn-ghost flex-1"
              href="https://github.com/rocketfox"
              aria-label="GitHub"
              target="_blank"
              rel="noreferrer"
              onClick={() => setOpen(false)}
            >
              <FaGithub className="h-5 w-5" /> GitHub
            </a>
            <a
              className="btn btn-ghost flex-1"
              href="https://linkedin.com/in/rocketfox"
              aria-label="LinkedIn"
              target="_blank"
              rel="noreferrer"
              onClick={() => setOpen(false)}
            >
              <FaLinkedin className="h-5 w-5" /> LinkedIn
            </a>
            <button
              className="btn btn-ghost"
              onClick={() => {
                toggleTheme();
                setOpen(false);
              }}
              aria-label="Cambiar tema"
              title={`Cambiar a ${normalizeTheme(theme) === "dark" ? "cupcake" : "oscuro"}`}
            >
              {normalizeTheme(theme) === "dark" ? <FiSun className="h-5 w-5" /> : <FiMoon className="h-5 w-5" />}
            </button>
          </li>
        </ul>
      </div>
    </nav>
  );
}
