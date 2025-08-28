import React, { useRef, useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import PromoAnahuac from "./PromoAnahuac";
import BrowserWindow from "./hero/BrowserWindow";
import AppWindow from "./hero/AppWindow";
import { FaGithub as Github, FaLinkedin as Linkedin } from "react-icons/fa";
import { Mail, Rocket, Gauge, Accessibility, ShieldCheck } from "lucide-react";

/* Helpers and AppWindow extracted to `src/components/hero/*` */
export default function HeroRocketFox() {
  const prefersReduced = useReducedMotion();

  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.06 } } };
  const item = { hidden: { y: 10, opacity: 0 }, show: { y: 0, opacity: 1, transition: { duration: 0.45, ease: "easeOut" } } };

  function TechPill({ icon: Icon, label }) {
    return (
      <span className="inline-flex items-center gap-2 rounded-full border border-base-300/70 dark:border-white/10 bg-base-100/90 px-2.5 py-1 text-[11px] shadow-inner">
        <Icon className="h-4 w-4" />
        <span className="rf-subtle">{label}</span>
      </span>
    );
  }

  return (
    <header id="main" className="relative pt-16 md:pt-20">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 btn btn-sm btn-primary">
        Saltar al contenido
      </a>

      <motion.div variants={container} initial="hidden" animate="show" className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-start gap-y-12 gap-x-8 px-6 md:grid-cols-12">
        {/* LEFT */}
        <div className="md:col-span-7 lg:col-span-7">
          <motion.div variants={item} className="mb-4 inline-flex items-center gap-2 rounded-full border border-base-300/70 dark:border-white/10 bg-base-100/90 dark:bg-base-100/40 px-3 py-2 text-sm shadow-inner backdrop-blur">
            <span className="badge badge-info badge-sm" aria-hidden="true" />
            <span className="text-base-content/85 dark:text-neutral-content/80">Enterprise Frontend Engineering</span>
          </motion.div>

          <motion.h1 variants={item} className="text-balance text-4xl md:text-5xl lg:text-6xl font-black leading-[1.05] tracking-tight">
            RocketFox
            <span className="block text-base-content/80 md:mt-2 md:text-xl">Soluciones frontend de alto rendimiento para productos digitales.</span>
          </motion.h1>

          <motion.p variants={item} className="mt-5 max-w-[62ch] text-pretty text-lg leading-relaxed text-base-content/80 dark:text-neutral-content/80">
            Arquitectura, desarrollo e integración de interfaces <strong>robustas</strong>, <strong>accesibles</strong> y <strong>medibles</strong>. Especialistas en React, Tailwind y Motion con enfoque en calidad, escalabilidad y Core Web Vitals.
          </motion.p>

          <motion.div variants={item} className="mt-6 flex flex-wrap items-center gap-3">
            <TechPill icon={Gauge} label="SLO LCP ≤ 1.5s • CWV verde" />
            <TechPill icon={Accessibility} label="WCAG AA+ por defecto" />
            <TechPill icon={ShieldCheck} label="Auditorías y seguridad UI" />
          </motion.div>

          {/* Contacto */}
          <motion.div variants={item} className="mt-8">
            <div className="rounded-2xl border border-base-300/70 dark:border-white/10 bg-base-100/90 dark:bg-base-100/40 p-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <a href="mailto:hola@rocketfox.dev" className="btn btn-ghost h-11 md:h-12 w-full justify-start gap-2 overflow-hidden">
                  <Mail className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="flex-1 truncate" title="hola@rocketfox.dev">hola@rocketfox.dev</span>
                </a>
                <a href="https://github.com/rocketfox" className="btn btn-ghost h-11 md:h-12 w-full justify-start gap-2 overflow-hidden" aria-label="GitHub">
                  <Github className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="flex-1 truncate" title="github.com/rocketfox">github.com/rocketfox</span>
                </a>
                <a href="https://linkedin.com/in/rocketfox" className="btn btn-ghost h-11 md:h-12 w-full justify-start gap-2 overflow-hidden" aria-label="LinkedIn">
                  <Linkedin className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="flex-1 truncate" title="linkedin.com/in/rocketfox">linkedin.com/in/rocketfox</span>
                </a>
              </div>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div variants={item} className="mt-8">
            <div className="rounded-2xl border border-base-300/70 dark:border-white/10 bg-base-100/90 dark:bg-base-100/40 p-4">
              <div className="grid grid-cols-3 gap-4 text-center">
                {[
                  { k: "Entregas", v: "120+", d: "B2B • SaaS • E-commerce" },
                  { k: "Lighthouse", v: "98–100", d: "Performance & A11y" },
                  { k: "Stack", v: "React", d: "Tailwind • Motion" },
                ].map((s) => (
                  <div key={s.k} className="min-h-[84px] flex flex-col justify-between">
                    <div className="text-xs text-base-content/70 dark:text-neutral-content/70">{s.k}</div>
                    <div className="text-2xl font-bold">{s.v}</div>
                    <div className="text-xs text-base-content/70 dark:text-neutral-content/60">{s.d}</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* RIGHT */}
        <div className="md:col-span-5 lg:col-span-5">
          <div className="relative min-h-[420px] sm:min-h-[460px] lg:min-h-[520px] md:pr-6 lg:pr-10 overflow-visible">
            {/* Ventana de código (atrás) */}
            <motion.div
              initial={prefersReduced ? undefined : { opacity: 0, y: 8, scale: 0.98 }}
              animate={prefersReduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.6 }}
              className="relative z-20 mx-auto w-full max-w-xl pointer-events-auto"
            >
              <BrowserWindow>
                <div className="relative rounded-b-2xl bg-gradient-to-b from-base-100 to-base-100/70 dark:from-base-100/70 dark:to-base-100/40 p-5">
                  <div className="h-[180px] sm:h-[220px] lg:h-[260px] overflow-auto">
                    <pre className="whitespace-pre font-mono text-[13px] leading-6 text-base-content/85 dark:text-neutral-content/80">
{`export function Button(){
  return (
    <button className="btn btn-primary">
      <Rocket className="w-4 h-4" /> Deploy
    </button>
  )
}`}
                    </pre>
                  </div>

                  <motion.div initial={{ width: 0 }} whileInView={{ width: "100%" }} viewport={{ once: true }} transition={{ duration: 1.2, ease: "easeOut" }} className="mt-4 h-0.5 w-0 bg-gradient-to-r from-primary via-secondary to-accent" />

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <a href="#projects" className="btn btn-primary gap-2">
                      <Rocket className="h-4 w-4" aria-hidden="true" /> Casos de estudio
                    </a>
                    <a href="#services" className="btn btn-ghost">Servicios</a>
                  </div>
                </div>
              </BrowserWindow>
            </motion.div>

            {/* AppWindow — más a la derecha y arriba; no tapa el de atrás */}
            <motion.div
              initial={prefersReduced ? undefined : { opacity: 0, y: 12 }}
              whileInView={prefersReduced ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.08 }}
              className="relative mx-auto mt-6 w-full max-w-xs md:max-w-sm md:absolute md:right-[-64px] lg:right-[-84px] md:top-[-28px] lg:top-[-36px] md:mt-0 z-40 pointer-events-auto"
            >
              <AppWindow />
            </motion.div>
          </div>
        </div>
      </motion.div>
  {/* Promo Anáhuac (banner móvil + ticket desktop) */}
  <PromoAnahuac />

  {/* Ribbon inferior */}
      <div className="relative z-10 mx-auto mt-12 md:mt-14 max-w-7xl px-6">
        <div className="rounded-2xl border border-base-300/70 dark:border-white/10 bg-base-100/90 dark:bg-base-100/40 p-4 md:p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-sm md:text-base">
              <div className="avatar">
                <div className="w-8 rounded-full ring ring-primary ring-offset-2 ring-offset-base-100">
                  <img src="https://api.dicebear.com/9.x/pixel-art/svg?seed=rocketfox" alt="Avatar" />
                </div>
              </div>
              <span className="text-base-content/80 dark:text-neutral-content/80">
                Contacto directo: <strong>hola@rocketfox.dev</strong>
              </span>
            </div>
            <div className="join">
              <a href="https://github.com/rocketfox" className="btn join-item btn-sm md:btn-md btn-ghost">
                <Github className="h-4 w-4" aria-hidden="true" /> GitHub
              </a>
              <a href="https://linkedin.com/in/rocketfox" className="btn join-item btn-sm md:btn-md btn-ghost">
                <Linkedin className="h-4 w-4" aria-hidden="true" /> LinkedIn
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
