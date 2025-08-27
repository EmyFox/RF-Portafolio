import React from "react";
import { motion } from "framer-motion";
import { Rocket, Sparkles, Code2, Gauge, Accessibility, Github, Linkedin, Mail } from "lucide-react";

/**
 * HERO • RocketFox — Tailwind + daisyUI + Framer Motion
 * - Sin dependencias extras (solo lucide-react opcional para íconos)
 * - Accesible (skip link, aria-labels, contraste)
 * - Rendimiento (animaciones suaves, imágenes inline-free)
 * - UI con daisyUI: btn, badge, stats, avatar-group, tooltip
 * - Fondo reactivo: grid + aurora + glow
 */

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const item = {
  hidden: { y: 12, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { duration: 0.5, ease: "easeOut" } },
};

function FloatingBadge({ className = "", children }) {
  return (
    <motion.div
      initial={{ y: 8, opacity: 0, scale: 0.96 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      transition={{ duration: 0.6 }}
      className={
        "tooltip tooltip-open before:text-xs before:content-[attr(data-tip)]" +
        " " +
        className
      }
    >
      <div className="badge badge-lg badge-primary/90 shadow-lg shadow-primary/20 backdrop-blur">
        {children}
      </div>
    </motion.div>
  );
}

export default function Hero() {
  return (
    <header
      id="home"
      className="relative isolate min-h-[92vh] overflow-hidden py-20 md:py-28"
      data-theme="night"
    >
      {/* ===== Background layers ===== */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
      >
        {/* Grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,.06)_1px,transparent_1px)] bg-[size:28px_28px] opacity-30" />
        {/* Aurora */}
        <div className="absolute -top-32 -left-24 h-[38rem] w-[38rem] rounded-full blur-3xl opacity-30 bg-gradient-to-tr from-primary/40 via-secondary/30 to-accent/30" />
        <div className="absolute -bottom-24 -right-24 h-[30rem] w-[30rem] rounded-full blur-3xl opacity-25 bg-gradient-to-br from-secondary/40 via-primary/30 to-info/30" />
        {/* Center glow */}
        <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-[120px]" />
      </div>

      {/* ===== Skip link ===== */}
      <a href="#projects" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 btn btn-sm btn-primary">
        Saltar a proyectos
      </a>

      {/* ===== Content ===== */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-6 md:grid-cols-2 md:gap-12"
      >
        {/* LEFT: Copy + CTAs + Social proof */}
        <div>
          <motion.div variants={item} className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-base-100/40 px-3 py-2 text-sm shadow-inner backdrop-blur">
            <span className="badge badge-success badge-sm" aria-hidden />
            <span className="text-neutral-content/80">Disponible para proyectos selectos</span>
          </motion.div>

          <motion.h1 variants={item} className="text-balance text-4xl font-black leading-tight tracking-tight md:text-6xl">
            Hola, soy <span className="from-primary via-secondary to-accent bg-gradient-to-r bg-clip-text text-transparent">RocketFox</span>
            <span className="block text-base-content/70 md:mt-2 md:text-xl">Frontend Engineer • UI Dev • Performance Lover</span>
          </motion.h1>

          <motion.p variants={item} className="mt-5 max-w-xl text-pretty text-lg leading-relaxed text-neutral-content/80">
            Diseño y construyo interfaces <strong>rápidas</strong>, <strong>accesibles</strong> y <strong>hermosas</strong> usando <span className="font-semibold">React</span>, <span className="font-semibold">Tailwind</span> y <span className="font-semibold">Framer Motion</span>. Pixel‑perfect, Core Web Vitals verdes y detalle artesanal.
          </motion.p>

          <motion.div variants={item} className="mt-7 flex flex-wrap gap-3">
            <a href="#projects" className="btn btn-primary btn-lg gap-2">
              <Rocket className="h-5 w-5" /> Ver proyectos
            </a>
            <a href="#contact" className="btn btn-outline btn-lg">
              Trabajemos juntos
            </a>
            <div className="hidden md:inline-flex items-center gap-2 rounded-xl border border-white/10 bg-base-100/40 px-3 py-2">
              <Gauge className="h-4 w-4" />
              <span className="text-sm text-neutral-content/70">LCP ~1.3s • 100/100 A11y</span>
            </div>
          </motion.div>

          {/* Social proof / avatars */}
          <motion.div variants={item} className="mt-8 flex flex-wrap items-center gap-5">
            <div className="avatar-group -space-x-5 rtl:space-x-reverse">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="avatar">
                  <div className="w-10 border-2 border-base-100 rounded-full">
                    <img src={`https://api.dicebear.com/9.x/identicon/svg?seed=rf${i}`} alt="User avatar" />
                  </div>
                </div>
              ))}
            </div>
            <p className="text-sm text-neutral-content/70">
              +50 clientes felices • startups, e‑commerce, educación
            </p>
          </motion.div>

          {/* Stats */}
          <motion.div variants={item} className="mt-8">
            <div className="stats bg-base-100/40 shadow-lg border border-white/10">
              <div className="stat">
                <div className="stat-title">Proyectos</div>
                <div className="stat-value">120+</div>
                <div className="stat-desc">UI/UX y Frontend</div>
              </div>
              <div className="stat">
                <div className="stat-title">Lighthouse</div>
                <div className="stat-value">98‑100</div>
                <div className="stat-desc">Performance & A11y</div>
              </div>
              <div className="stat">
                <div className="stat-title">Stack</div>
                <div className="stat-value">React</div>
                <div className="stat-desc">Tailwind • Motion</div>
              </div>
            </div>
          </motion.div>

          {/* Social links */}
          <motion.nav variants={item} className="mt-6 flex items-center gap-3">
            <a href="https://github.com/rocketfox" className="btn btn-sm btn-ghost" aria-label="GitHub">
              <Github className="h-5 w-5" />
            </a>
            <a href="https://linkedin.com/in/rocketfox" className="btn btn-sm btn-ghost" aria-label="LinkedIn">
              <Linkedin className="h-5 w-5" />
            </a>
            <a href="mailto:hola@rocketfox.dev" className="btn btn-sm btn-ghost" aria-label="Enviar correo">
              <Mail className="h-5 w-5" />
            </a>
          </motion.nav>
        </div>

        {/* RIGHT: Showcase / "live card" */}
        <motion.div
          variants={item}
          className="relative"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
        >
          {/* Floating badges */}
          <div className="pointer-events-none absolute -left-6 -top-3 hidden md:block" data-tip="Motion">
            <FloatingBadge>
              <Sparkles className="mr-1 h-4 w-4" /> Framer Motion
            </FloatingBadge>
          </div>
          <div className="pointer-events-none absolute -right-4 top-16 hidden md:block" data-tip="A11y">
            <FloatingBadge>
              <Accessibility className="mr-1 h-4 w-4" /> WCAG AA+
            </FloatingBadge>
          </div>
          <div className="pointer-events-none absolute -left-2 bottom-10 hidden md:block" data-tip="Stack">
            <FloatingBadge>
              <Code2 className="mr-1 h-4 w-4" /> React + Tailwind
            </FloatingBadge>
          </div>

          {/* Showcase Card */}
          <motion.div
            whileHover={{ rotateX: 6, rotateY: -6, scale: 1.01 }}
            transition={{ type: "spring", stiffness: 120, damping: 12 }}
            className="relative mx-auto w-full max-w-xl"
          >
            <div className="card glass border border-white/10 shadow-2xl">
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
                <div className="relative overflow-hidden rounded-b-2xl bg-base-100/60 p-5">
                  <pre className="whitespace-pre-wrap text-xs leading-relaxed text-neutral-content/80"><code>{`export default function Button(){\n  return (\n    <button className=\"btn btn-primary\">\n      <Rocket className=\"w-4 h-4\" /> Deploy now\n    </button>\n  )\n}`} </code></pre>

                  {/* animated underline */}
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: "100%" }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.2, ease: "easeOut" }}
                    className="mt-4 h-0.5 w-0 bg-gradient-to-r from-primary via-secondary to-accent"
                  />

                  {/* CTA inside card */}
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button className="btn btn-primary gap-2">
                      <Rocket className="h-4 w-4" /> Desplegar demo
                    </button>
                    <button className="btn btn-ghost">Ver case study</button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* ===== Bottom ribbon ===== */}
      <div className="relative z-10 mx-auto mt-14 max-w-7xl px-6">
        <div className="rounded-2xl border border-white/10 bg-base-100/40 p-4 md:p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-sm md:text-base">
              <div className="avatar">
                <div className="w-8 rounded-full ring ring-primary ring-offset-2 ring-offset-base-100">
                  <img src="https://api.dicebear.com/9.x/pixel-art/svg?seed=rocketfox" alt="Avatar" />
                </div>
              </div>
              <span className="text-neutral-content/80">Disponible para <strong>colaboraciones</strong> y <strong>mentorías</strong>.</span>
            </div>
            <div className="join">
              <a href="#projects" className="btn join-item btn-sm md:btn-md btn-primary">Explorar proyectos</a>
              <a href="#contact" className="btn join-item btn-sm md:btn-md btn-ghost">Contacto</a>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
