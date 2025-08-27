import React, { useRef, useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Rocket,
  Sparkles,
  Code2,
  Gauge,
  Accessibility,
  Github,
  Linkedin,
  Mail,
  ShieldCheck,
} from "lucide-react";

/**
 * HERO • RocketFox — Tailwind + daisyUI + Framer Motion
 * - Sin formularios (solo datos/acciones de contacto)
 * - Accesible (skip link, focus ring, reduced motion)
 * - Tema: hereda de <html data-theme="light|night"> (no sobrescribe)
 */

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const item = {
  hidden: { y: 12, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { duration: 0.5, ease: "easeOut" } },
};

function TechPill({ icon: Icon, label }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-base-100/40 px-3 py-2 text-sm shadow-inner backdrop-blur">
      <Icon className="h-4 w-4" />
      <span className="text-neutral-content/80">{label}</span>
    </div>
  );
}

function GlowCursorLayer() {
  // Spotlight suave; no listeners si no es puntero fino o si reduce motion
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const isFinePointer = window.matchMedia?.("(pointer: fine)")?.matches;
    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (!isFinePointer || prefersReduced) return;

    const move = (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--x", `${e.clientX - r.left}px`);
      el.style.setProperty("--y", `${e.clientY - r.top}px`);
    };
    el.addEventListener("pointermove", move);
    return () => el.removeEventListener("pointermove", move);
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 [--x:50%] [--y:40%]"
    >
      <div className="pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(300px_300px_at_var(--x)_var(--y),#000_0%,transparent_60%)]">
        {/* grid + auroras (usan tokens de daisyUI, cambian con el tema) */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,.06)_1px,transparent_1px)] bg-[size:28px_28px]" />
        <div className="absolute -top-32 -left-24 h-[38rem] w-[38rem] rounded-full blur-3xl opacity-30 bg-gradient-to-tr from-primary/40 via-secondary/30 to-accent/30" />
        <div className="absolute -bottom-24 -right-24 h-[30rem] w-[30rem] rounded-full blur-3xl opacity-25 bg-gradient-to-br from-secondary/40 via-primary/30 to-info/30" />
      </div>
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-[120px]" />
    </div>
  );
}

export default function Hero() {
  const prefersReduced = useReducedMotion();

  return (
    // ❗️SIN data-theme aquí: hereda del <html data-theme="...">
    <header id="home" className="relative isolate min-h-[92vh] overflow-hidden py-20 md:py-28">
      {/* Fondo reactivo al cursor (siempre detrás y sin capturar clicks) */}
      <GlowCursorLayer />

      {/* Skip link */}
      <a
        href="#projects"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 btn btn-sm btn-primary"
      >
        Saltar a proyectos
      </a>

      {/* Content */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-6 md:grid-cols-12 md:gap-12"
      >
        {/* LEFT */}
        <div className="md:col-span-6 lg:col-span-6">
          <motion.div
            variants={item}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-base-100/40 px-3 py-2 text-sm shadow-inner backdrop-blur"
          >
            <span className="badge badge-info badge-sm" aria-hidden />
            <span className="text-neutral-content/80">Enterprise Frontend Engineering</span>
          </motion.div>

          <motion.h1
            variants={item}
            className="text-balance text-4xl font-black leading-tight tracking-tight md:text-6xl"
          >
            RocketFox
            <span className="block text-base-content/70 md:mt-2 md:text-xl">
              Soluciones frontend de alto rendimiento para productos digitales.
            </span>
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-5 max-w-xl text-pretty text-lg leading-relaxed text-neutral-content/80"
          >
            Arquitectura, desarrollo e integración de interfaces <strong>robustas</strong>,{" "}
            <strong>accesibles</strong> y <strong>medibles</strong>. Especialistas en React,
            Tailwind y Motion con enfoque en calidad, escalabilidad y Core Web Vitals.
          </motion.p>

          {/* Claims técnicos */}
          <motion.div variants={item} className="mt-6 flex flex-wrap items-center gap-3">
            <TechPill icon={Gauge} label="SLO LCP ≤ 1.5s • CWV verde" />
            <TechPill icon={Accessibility} label="WCAG AA+ por defecto" />
            <TechPill icon={ShieldCheck} label="Auditorías y seguridad UI" />
          </motion.div>

          {/* Contacto (sin formularios) */}
          <motion.div variants={item} className="mt-8">
            <div className="rounded-2xl border border-white/10 bg-base-100/40 p-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <a href="mailto:hola@rocketfox.dev" className="btn btn-ghost justify-start gap-2">
                  <Mail className="h-5 w-5" /> hola@rocketfox.dev
                </a>
                <a
                  href="https://github.com/rocketfox"
                  className="btn btn-ghost justify-start gap-2"
                  aria-label="GitHub"
                >
                  <Github className="h-5 w-5" /> github.com/rocketfox
                </a>
                <a
                  href="https://linkedin.com/in/rocketfox"
                  className="btn btn-ghost justify-start gap-2"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="h-5 w-5" /> linkedin.com/in/rocketfox
                </a>
              </div>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div variants={item} className="mt-8">
            <div className="rounded-2xl border border-white/10 bg-base-100/40 p-4">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-xs text-neutral-content/70">Entregas</div>
                  <div className="text-2xl font-bold">120+</div>
                  <div className="text-xs text-neutral-content/60">B2B • SaaS • E-commerce</div>
                </div>
                <div>
                  <div className="text-xs text-neutral-content/70">Lighthouse</div>
                  <div className="text-2xl font-bold">98–100</div>
                  <div className="text-xs text-neutral-content/60">Performance & A11y</div>
                </div>
                <div>
                  <div className="text-xs text-neutral-content/70">Stack</div>
                  <div className="text-2xl font-bold">React</div>
                  <div className="text-xs text-neutral-content/60">Tailwind • Motion</div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* RIGHT: Showcase */}
        <motion.div
          variants={item}
          className="relative md:col-span-6 lg:col-span-6"
          initial={prefersReduced ? undefined : { opacity: 0, scale: 0.96 }}
          animate={prefersReduced ? undefined : { opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
        >
          {/* Badges decorativos (siempre detrás) */}
          <div className="pointer-events-none absolute -left-6 -top-3 hidden md:block -z-10">
            <div className="badge badge-lg badge-primary/90 ring-1 ring-white/20 shadow-lg shadow-primary/20 backdrop-blur">
              <Sparkles className="mr-1 h-4 w-4" /> Motion
            </div>
          </div>
          <div className="pointer-events-none absolute -right-4 top-16 hidden md:block -z-10">
            <div className="badge badge-lg badge-primary/90 ring-1 ring-white/20 shadow-lg shadow-primary/20 backdrop-blur">
              <Accessibility className="mr-1 h-4 w-4" /> WCAG
            </div>
          </div>
          <div className="pointer-events-none absolute -left-2 bottom-10 hidden md:block -z-10">
            <div className="badge badge-lg badge-primary/90 ring-1 ring-white/20 shadow-lg shadow-primary/20 backdrop-blur">
              <Code2 className="mr-1 h-4 w-4" /> React + Tailwind
            </div>
          </div>

          {/* Showcase Card */}
          <motion.div
            whileHover={prefersReduced ? undefined : { rotateX: 6, rotateY: -6, scale: 1.01 }}
            transition={{ type: "spring", stiffness: 120, damping: 12 }}
            className="relative z-20 mx-auto w-full max-w-xl will-change-transform"
          >
            <div className="card glass overflow-hidden border border-white/10 shadow-2xl">
              <div className="card-body p-0">
                {/* Window header */}
                <div className="flex items-center justify-between rounded-t-2xl border-b border-white/10 bg-base-200/60 px-4 py-3">
                  <div className="flex items-center gap-1.5" aria-hidden>
                    <span className="h-3 w-3 rounded-full bg-error/80" />
                    <span className="h-3 w-3 rounded-full bg-warning/80" />
                    <span className="h-3 w-3 rounded-full bg-success/80" />
                  </div>
                  <div className="text-xs text-neutral-content/70">/src/components/Hero.jsx</div>
                </div>

                {/* Code-like preview */}
                <div className="relative overflow-hidden rounded-b-2xl bg-gradient-to-b from-base-100/70 to-base-100/40 p-5">
                  <pre className="whitespace-pre-wrap font-mono text-[13px] leading-6 text-neutral-content/80">
                    <code>{`export function Button(){
  return (
    <button className="btn btn-primary">
      <Rocket className="w-4 h-4" /> Deploy
    </button>
  )
}`}</code>
                  </pre>

                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: "100%" }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                    className="mt-4 h-0.5 w-0 bg-gradient-to-r from-primary via-secondary to-accent"
                  />

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <a href="#projects" className="btn btn-primary gap-2">
                      <Rocket className="h-4 w-4" /> Casos de estudio
                    </a>
                    <a href="#services" className="btn btn-ghost">
                      Servicios
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Bottom ribbon */}
      <div className="relative z-10 mx-auto mt-14 max-w-7xl px-6">
        <div className="rounded-2xl border border-white/10 bg-base-100/40 p-4 md:p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-sm md:text-base">
              <div className="avatar">
                <div className="w-8 rounded-full ring ring-primary ring-offset-2 ring-offset-base-100">
                  <img
                    src="https://api.dicebear.com/9.x/pixel-art/svg?seed=rocketfox"
                    alt="Avatar"
                  />
                </div>
              </div>
              <span className="text-neutral-content/80">
                Contacto directo: <strong>hola@rocketfox.dev</strong>
              </span>
            </div>
            <div className="join">
              <a href="https://github.com/rocketfox" className="btn join-item btn-sm md:btn-md btn-ghost">
                <Github className="h-4 w-4" /> GitHub
              </a>
              <a href="https://linkedin.com/in/rocketfox" className="btn join-item btn-sm md:btn-md btn-ghost">
                <Linkedin className="h-4 w-4" /> LinkedIn
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
