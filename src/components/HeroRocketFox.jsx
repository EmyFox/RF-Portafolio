// HeroRocketFox.jsx — v3.2.1 (visible + altura fija móvil)
import React, { useRef, useState, useEffect, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import PromoAnahuac from "./PromoAnahuac";
import BrowserWindow from "./hero/BrowserWindow";
import AppWindow from "./hero/AppWindow";
import { FaGithub as Github, FaLinkedin as Linkedin } from "react-icons/fa";
import { Mail, Gauge, Accessibility, ShieldCheck } from "lucide-react";

/**
 * HeroRocketFox — para estudiantes y pymes
 * - Misma estructura que funciona con tu <BrowserWindow>
 * - Área de código con altura fija en móvil (no expande el layout)
 * - Animación estable (StrictMode-safe)
 */
export default function HeroRocketFox() {
  const prefersReduced = useReducedMotion();
  const rootRef = useRef(null);

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.04 } },
  };
  const item = {
    hidden: { y: 8, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { duration: 0.32, ease: "easeOut" } },
  };

  function TechPill({ icon: Icon, label }) {
    return (
      <span className="inline-flex items-center gap-2 rounded-full border border-base-300/60 dark:border-white/10 bg-base-100 px-2.5 py-1 text-[11px] shadow-sm">
        <Icon className="h-4 w-4" />
        <span className="opacity-80">{label}</span>
      </span>
    );
  }

  return (
    <header id="main" ref={rootRef} className="relative overflow-clip pt-12 sm:pt-16 md:pt-20">
      <FXBackdrop />

      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 btn btn-sm btn-primary">
        Saltar al contenido
      </a>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-start gap-y-10 gap-x-8 px-4 sm:px-6 md:grid-cols-12"
      >
        {/* LEFT */}
        <div className="md:col-span-7 lg:col-span-7">
          <motion.div
            variants={item}
            className="mb-3 inline-flex items-center gap-2 rounded-full border border-base-300/60 dark:border-white/10 bg-base-100 px-3 py-2 text-[13px] shadow-sm"
          >
            <span className="badge badge-info badge-sm" aria-hidden="true" />
            <span className="opacity-85">Hecho para estudiantes y pequeñas empresas</span>
          </motion.div>

          <motion.h1
            variants={item}
            className="font-black tracking-tight leading-[1.08] text-[clamp(28px,7vw,48px)] md:text-5xl lg:text-6xl"
          >
            <span className="bg-gradient-to-r from-orange-400 via-fuchsia-400 to-indigo-400 bg-clip-text text-transparent">
              RocketFox
            </span>
            <span className="block mt-1 text-base-content/80 md:text-xl">
              Tu página web profesional, fácil y sin enredos.
            </span>
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-4 max-w-prose text-[clamp(14px,3.8vw,18px)] leading-relaxed text-base-content/80 dark:text-neutral-content/80"
          >
            Si no sabes por dónde empezar, aquí lo hago simple: me cuentas tu idea, yo diseño tu sitio, y lo dejamos listo para
            que te encuentren en Internet. Sin palabras raras. Sin estrés.
          </motion.p>

          <motion.div variants={item} className="mt-5 flex flex-wrap items-center gap-2.5">
            <TechPill icon={Accessibility} label="Se ve perfecto en celular" />
            <TechPill icon={Gauge} label="Carga rápido" />
            <TechPill icon={ShieldCheck} label="Seguro y confiable" />
          </motion.div>

          {/* Contacto */}
          <motion.div variants={item} className="mt-7">
            <div className="rounded-2xl border border-base-300/60 dark:border-white/10 bg-base-100 p-3 sm:p-4">
              <div className="grid grid-cols-1 gap-2.5 sm:gap-3 sm:grid-cols-3">
                <a href="mailto:hola@rocketfox.dev" className="btn btn-ghost h-12 w-full justify-start gap-2 overflow-hidden">
                  <Mail className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="flex-1 truncate" title="hola@rocketfox.dev">hola@rocketfox.dev</span>
                </a>
                <a href="https://github.com/rocketfox" className="btn btn-ghost h-12 w-full justify-start gap-2 overflow-hidden" aria-label="GitHub">
                  <Github className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="flex-1 truncate" title="github.com/rocketfox">github.com/rocketfox</span>
                </a>
                <a href="https://linkedin.com/in/rocketfox" className="btn btn-ghost h-12 w-full justify-start gap-2 overflow-hidden" aria-label="LinkedIn">
                  <Linkedin className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="flex-1 truncate" title="linkedin.com/in/rocketfox">linkedin.com/in/rocketfox</span>
                </a>
              </div>
            </div>
          </motion.div>

          {/* Cómo funciona (3 pasos) */}
          <motion.div variants={item} className="mt-7">
            <div className="rounded-2xl border border-base-300/60 dark:border-white/10 bg-base-100 p-3 sm:p-4">
              <div className="grid grid-cols-3 gap-3 text-center">
                {[
                  { k: "Paso 1", v: "Cuéntame tu idea", d: "¿Qué necesitas? Página personal, negocio, portafolio…" },
                  { k: "Paso 2", v: "Te muestro el diseño", d: "Revisamos juntos y ajustamos hasta que te encante" },
                  { k: "Paso 3", v: "Publicamos tu web", d: "Con tu dominio y lista para compartir" },
                ].map((s) => (
                  <div key={s.k} className="min-h-[88px] flex flex-col justify-between">
                    <div className="text-[11px] opacity-70">{s.k}</div>
                    <div className="text-[clamp(16px,5vw,20px)] font-bold">{s.v}</div>
                    <div className="text-[11px] opacity-60">{s.d}</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* RIGHT */}
        <div className="md:col-span-5 lg:col-span-5">
          <div className="relative min-h-[320px] sm:min-h-[420px] lg:min-h-[520px] md:pr-6 lg:pr-10 overflow-visible">
            {/* Ventana con animación de código (MISMO patrón que v3.2) */}
            <motion.div
              initial={prefersReduced ? undefined : { opacity: 0, y: 8, scale: 0.99 }}
              animate={prefersReduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.45 }}
              className="relative z-20 mx-auto w-full max-w-[min(100%,520px)] pointer-events-auto"
            >
              <BrowserWindow>
                <div className="relative rounded-b-2xl bg-base-100 p-4 sm:p-5">
                  {/* Altura fija por breakpoint para que NO expanda el layout */}
                  <div className="h-[260px] sm:h-[300px] lg:h-[340px] overflow-auto">
                    {/* speed: slow | normal | fast | turbo */}
                    <AnimatedCodeHypno prefersReduced={prefersReduced} speed="fast" />
                  </div>
                </div>
              </BrowserWindow>
            </motion.div>

            {/* Promo Anáhuac docked inside right column */}
            <PromoAnahuac
              variant="dock"
              stickyWithin
              palette="brand"           // o "nord"
              size="tiny"
              density="compact"
              headline="Estudiantes Anáhuac"
              subcopy="Descuento para estudiantes Anáhuac."
              smartCollapse
              collapseAfterMs={7000}
              rememberClose
              className="relative z-30 mx-auto mt-3 md:mt-4 w-full max-w-[min(100%,390px)] md:pr-6 lg:pr-10"
            />

            {/* AppWindow — apilado en móvil; absoluto solo desde md */}
            <motion.div
              initial={prefersReduced ? undefined : { opacity: 0, y: 10 }}
              whileInView={prefersReduced ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.04 }}
              className="relative mx-auto mt-6 w-full max-w-[420px] sm:max-w-sm md:absolute md:right-[-64px] lg:right-[-84px] md:top-[-28px] lg:top-[-36px] md:mt-0 z-40 pointer-events-auto"
            >
              <AppWindow />
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Ribbon inferior */}
      <div className="relative z-10 mx-auto mt-10 md:mt-12 max-w-7xl px-4 sm:px-6">
        <div className="rounded-2xl border border-base-300/60 dark:border-white/10 bg-base-100 p-3 sm:p-4">
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-center gap-3 text-[13px] sm:text-sm">
              <div className="flex items-center gap-4">
                <div className="avatar">
                  <div className="w-24 h-24 rounded-full ring ring-primary ring-offset-2 ring-offset-base-100 overflow-hidden">
                    <img src={new URL("../assets/yo.png", import.meta.url).href} alt="Emiliano L. Avatar" className="object-cover w-full h-full" />
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-bold text-lg">Emiliano L.</span>
                  <span className="text-sm opacity-80">Estudiante de Ingeniería Industrial<br/>Universidad Anáhuac Xalapa</span>
                  <img src="https://www.anahuac.mx/veracruz/matrix/logomain-2022m.png" alt="Logo Anáhuac" className="h-10 w-auto mt-1" style={{maxWidth:'170px'}} />
                </div>
              </div>
              <span className="opacity-80">¿Tienes dudas? Escríbeme a <strong>hola@rocketfox.dev</strong></span>
            </div>
            <div className="join w-full sm:w-auto">
              <a href="https://github.com/rocketfox" className="btn join-item btn-sm md:btn-md btn-ghost w-full sm:w-auto">
                <Github className="h-4 w-4" aria-hidden="true" /> GitHub
              </a>
              <a href="https://linkedin.com/in/rocketfox" className="btn join-item btn-sm md:btn-md btn-ghost w-full sm:w-auto">
                <Linkedin className="h-4 w-4" aria-hidden="true" /> LinkedIn
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Estilos del fondo */}
      <style>{`
        .fx-aurora-lite {
          position: absolute; inset: 0; pointer-events: none;
          background-image:
            radial-gradient(700px 380px at 70% 18%, rgba(236, 72, 153, 0.16), transparent 60%),
            radial-gradient(640px 360px at 28% 8%, rgba(79, 70, 229, 0.16), transparent 55%),
            radial-gradient(680px 380px at 80% 62%, rgba(251, 146, 60, 0.14), transparent 60%);
          background-repeat: no-repeat;
        }
        @media (min-width: 640px) {
          .fx-aurora-lite { background-image:
            radial-gradient(900px 480px at 70% 20%, rgba(236, 72, 153, 0.18), transparent 60%),
            radial-gradient(800px 460px at 30% 10%, rgba(79, 70, 229, 0.18), transparent 55%),
            radial-gradient(820px 480px at 80% 60%, rgba(251, 146, 60, 0.16), transparent 60%);
          }
        }
        .fx-grid-lite { position: absolute; inset: 0; pointer-events: none; opacity: .42; }
        .fx-grid-lite {
          background-image:
            linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px);
          background-size: 32px 32px;
          mask-image: radial-gradient(85% 70% at 50% 35%, black 60%, transparent 100%);
          -webkit-mask-image: radial-gradient(85% 70% at 50% 35%, black 60%, transparent 100%);
        }
      `}</style>
    </header>
  );
}

/* =============================== Fondo ULTRA-LITE =============================== */
function FXBackdrop() {
  return (
    <div aria-hidden className="absolute inset-0 -z-0">
      <div className="fx-aurora-lite" />
      <div className="fx-grid-lite" />
    </div>
  );
}

/* =========================================================================
   AnimatedCodeHypno — v3.2 StrictMode-safe (sin cambios de estructura)
   ======================================================================= */
function AnimatedCodeHypno({ prefersReduced = false, speed = "fast" }) {
  const scrollRef = useRef(null);
  const [buffer, setBuffer] = useState("");

  // Estado visible y refs lógicas
  const [sceneIdx, _setSceneIdx] = useState(0);
  const sceneIdxRef = useRef(0);
  const setSceneIdx = (v) => { sceneIdxRef.current = typeof v === "function" ? v(sceneIdxRef.current) : v; _setSceneIdx(sceneIdxRef.current); };

  const [segIdx, _setSegIdx] = useState(0);
  const segIdxRef = useRef(0);
  const setSegIdx = (v) => { segIdxRef.current = typeof v === "function" ? v(segIdxRef.current) : v; _setSegIdx(segIdxRef.current); };

  const [cursor, _setCursor] = useState(0);
  const cursorRef = useRef(0);
  const setCursor = (v) => { cursorRef.current = typeof v === "function" ? v(cursorRef.current) : v; _setCursor(cursorRef.current); };

  const [mode, _setMode] = useState("type");
  const modeRef = useRef("type");
  const setMode = (v) => { modeRef.current = typeof v === "function" ? v(modeRef.current) : v; _setMode(modeRef.current); };

  const bufferRef = useRef("");
  useEffect(() => { bufferRef.current = buffer; }, [buffer]);

  // Batch DOM updates: flush state at most once per frame
  const flushRafRef = useRef(0);
  const flush = () => {
    if (flushRafRef.current) return;
    flushRafRef.current = requestAnimationFrame(() => {
      flushRafRef.current = 0;
      const buf = bufferRef.current;
      // Prefer directly updating the code DOM to avoid frequent React renders.
      const el = codeRef.current;
      if (el) {
        const theme = (scenes[sceneIdxRef.current]?.theme) || "js";
        const lines = (buf || "").split("\n");
        el.innerHTML = lines
          .map((ln, i) => `<span class="rf-line ${i === lines.length - 1 ? "active" : ""}">${highlight(ln, theme) || " "}</span>`)
          .join("") + (prefersReduced ? "" : '<span class="rf-caret" />');
        // auto-scroll nearest overflow container
        const sc = scrollRef.current?.closest("[class*='overflow-auto'], [class*='overflow-scroll']");
        if (sc) sc.scrollTop = 1e9;
      } else {
        // fallback to react state if DOM ref not yet available
        _setBuffer(buf);
      }
    });
  };
  const _setBuffer = (val) => setBuffer(val);
  const writeBuffer = (next) => { bufferRef.current = next; flush(); };
  const appendBuffer = (str) => { if (!str) return; bufferRef.current = (bufferRef.current || "") + str; flush(); };

  // ref to the code element for direct DOM updates
  const codeRef = useRef(null);

  // StrictMode guards
  const runIdRef = useRef(Symbol("run"));
  const timersRef = useRef({ t: null, interval: null });

  // Velocidad
  const SPEED_MAP = { slow: 1.25, normal: 1.0, fast: 0.8, turbo: 0.6 };
  const factor = SPEED_MAP[speed] ?? SPEED_MAP.fast;
  const ms = (x) => Math.max(12, x * factor);

  // Escenas
  const scenes = useMemo(() => ([
    {
      theme: "js",
      segments: [
        { kind: "type", text: `// Sesion RocketFox - codigo real, sin plantillas\n` },
        { kind: "type", text: `import { createSite, deploy } from "rocketfox";\n` },
        { kind: "type", text: `\nconst site = createSite({\n` },
        { kind: "type", text: `  nombre: "Tu marca",\n  paginas: ["Inicio","Servicios","Contacto"],\n  responsive: true,\n  rapido: true,\n  seguro: tru` },
        { kind: "back",  count: 3 },
        { kind: "type", text: `e,\n});\n\n` },
        { kind: "type", text: `await deploy(site);\nconsole.log("Listo");\n` },
        { kind: "pause", ms: 600 },
      ],
    },
    {
      theme: "react",
      segments: [
        { kind: "type", text:
`// Componente React con Tailwind
export default function Hero() {
  return (
    <section className="mx-auto max-w-3xl p-6 text-center">
      <h1 className="text-3xl md:text-5xl font-black bg-gradient-to-r from-orange-400 via-fuchsia-400 to-indigo-400 bg-clip-text text-transparent">
        Sitios que se ven bien y venden
      </h1>
      <p className="mt-3 text-sm md:text-base text-base-content/80">
        Diseno, rendimiento y claridad. Tu cuentas la idea, yo me encargo del resto.
      </p>
      <a className="btn btn-primary mt-5">Hablemos</a>
    </section>
  );
}
` },
        { kind: "pause", ms: 400 },
        { kind: "back", count: 10 },
        { kind: "type", text: `    </section>\n  );\n}\n` },
        { kind: "pause", ms: 500 },
      ],
    },
    {
      theme: "cli",
      segments: [
        { kind: "type", text:
`$ npm run build
> rocketfox-app@1.0.0 build
> vite build

`},
        { kind: "frames", frames: [
          "[=         ] build 10%",
          "[==        ] build 20%",
          "[====      ] build 40%",
          "[======    ] build 60%",
          "[========  ] build 80%",
          "[==========] build 100%",
        ], perFrameMs: 220 },
        { kind: "type", text:
`\n[OK] Compilado en 2.3s - chunks optimizados
$ npx rocketfox deploy
>> Subiendo archivos...
`},
        { kind: "frames", frames: [
          ">> Subiendo archivos... 15%",
          ">> Subiendo archivos... 34%",
          ">> Subiendo archivos... 57%",
          ">> Subiendo archivos... 82%",
          ">> Subiendo archivos... 100%",
        ], perFrameMs: 220 },
        { kind: "type", text:
`\n[OK] Deploy listo: https://tumarca.rocketfox.dev
` },
        { kind: "pause", ms: 800 },
      ],
    },
  ]), []);

  // Highlight seguro
  const escapeHtml = (s) =>
    s.replace(/[&<>]/g, (ch) => (ch === "&" ? "&amp;" : ch === "<" ? "&lt;" : "&gt;"));

  const highlight = (line, theme) => {
    let s = escapeHtml(line);
    if (theme === "cli") {
      s = s
        .replace(/^(\$ .*)$/g, '<span class="tok-cli">$1</span>')
        .replace(/^(\[OK\].*)$/g, '<span class="tok-ok">$1</span>');
      return s;
    }
    s = s.replace(/^(?:\s*\/\/.*)$/g, (m) => `<span class="tok-com">${m}</span>`);
    s = s.replace(/("[^"\\]*(?:\\.[^"\\]*)*"|'[^'\\]*(?:\\.[^'\\]*)*')/g, '<span class="tok-str">$1</span>');
    s = s.replace(/\b(import|from|const|let|var|return|await|async|export|function|new|true|false|null)\b/g, '<span class="tok-kw">$1</span>');
    s = s.replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="tok-num">$1</span>');
    s = s.replace(/(&lt;\/?[A-Za-z][^&]*&gt;)/g, '<span class="tok-tag">$1</span>');
    s = s.replace(/\b([A-Za-z_]\w*)(?=\s*\()/g, '<span class="tok-fn">$1</span>');
    return s;
  };

  // Motor
  useEffect(() => {
    if (prefersReduced) {
      setBuffer(
`// Modo reducido
import { createSite, deploy } from "rocketfox";

const site = createSite({
  nombre: "Tu marca",
  paginas: ["Inicio","Servicios","Contacto"],
  responsive: true, rapido: true, seguro: true,
});

await deploy(site);
console.log("Listo");`
      );
      return;
    }

    // nuevo runId
    const runId = Symbol("run");
    runIdRef.current = runId;

    const clearTimers = () => {
      if (timersRef.current.t) { clearTimeout(timersRef.current.t); timersRef.current.t = null; }
      if (timersRef.current.interval) { clearInterval(timersRef.current.interval); timersRef.current.interval = null; }
    };

    const step = () => {
      if (runIdRef.current !== runId) return;

      const scene = scenes[sceneIdxRef.current % scenes.length];
      const seg = scene.segments[segIdxRef.current];

      if (!seg) {
        clearTimers();
        timersRef.current.t = setTimeout(() => {
          if (runIdRef.current !== runId) return;
          setBuffer("");
          setSegIdx(0);
          setCursor(0);
          setMode("type");
          setSceneIdx((i) => (i + 1) % scenes.length);
          step();
        }, ms(180));
        return;
      }

      if (seg.kind === "type") {
        clearTimers();
        const full = seg.text;
        const pos = cursorRef.current;
        const ch = full[pos];
        const more = pos + 1 < full.length;

        setBuffer((prev) => prev + (ch ?? ""));
        setCursor(pos + 1);

        if (more) {
          let delay = ch === "\n" ? ms(80) : ms(20 + Math.random() * 12);
          if (/[.,;)]/.test(ch || "")) delay += ms(20);
          timersRef.current.t = setTimeout(step, delay);
        } else {
          setCursor(0);
          setSegIdx((i) => i + 1);
          timersRef.current.t = setTimeout(step, ms(80));
        }
        return;
      }

      if (seg.kind === "back") {
        clearTimers();
        if (modeRef.current !== "back") setMode("back");

        let left = typeof seg._left === "number" ? seg._left : seg.count || 1;
        const doBack = () => {
          if (runIdRef.current !== runId) return;
          if (left > 0) {
            setBuffer((prev) => prev.slice(0, -1));
            left -= 1;
            seg._left = left;
            timersRef.current.t = setTimeout(doBack, ms(16 + Math.random() * 8));
          } else {
            delete seg._left;
            setMode("type");
            setSegIdx((i) => i + 1);
            timersRef.current.t = setTimeout(step, ms(60));
          }
        };
        doBack();
        return;
      }

      if (seg.kind === "pause") {
        clearTimers();
        timersRef.current.t = setTimeout(() => {
          if (runIdRef.current !== runId) return;
          setSegIdx((i) => i + 1);
          step();
        }, ms(seg.ms || 350));
        return;
      }

      if (seg.kind === "frames") {
        clearTimers();
        const frames = seg.frames || [];
        let fi = 0;

        const baseLines = (bufferRef.current.endsWith("\n") ? bufferRef.current : bufferRef.current + "\n").split("\n");

        timersRef.current.interval = setInterval(() => {
          if (runIdRef.current !== runId) return clearTimers();
          if (fi >= frames.length) {
            clearTimers();
            setSegIdx((i) => i + 1);
            timersRef.current.t = setTimeout(step, ms(60));
            return;
          }
          const lines = baseLines.slice();
          lines[lines.length - 1] = frames[fi++];
          setBuffer(lines.join("\n"));
        }, ms(seg.perFrameMs || 200));
        return;
      }
    };

  // (removed shadow runIdRef)
  }, []); // NOTA: bloque anterior se mantiene del v3.2 original

  // ==== BLOQUE CORRECTO (reemplaza el anterior para que compile bien) ====
  useEffect(() => {
    if (prefersReduced) return;

    const runId = Symbol("run");
    runIdRef.current = runId;

    const timersRef = { t: null, interval: null };

  const clearTimers = () => {
      if (timersRef.t) { clearTimeout(timersRef.t); timersRef.t = null; }
      if (timersRef.interval) { clearInterval(timersRef.interval); timersRef.interval = null; }
    };

    const step = () => {
      if (runIdRef.current !== runId) return;

      const scene = scenes[sceneIdxRef.current % scenes.length];
      const seg = scene.segments[segIdxRef.current];

      if (!seg) {
        clearTimers();
        timersRef.t = setTimeout(() => {
          if (runIdRef.current !== runId) return;
          setBuffer("");
          setSegIdx(0);
          setCursor(0);
          setMode("type");
          setSceneIdx((i) => (i + 1) % scenes.length);
          step();
        }, ms(180));
        return;
      }

      if (seg.kind === "type") {
        clearTimers();
        const full = seg.text;
        const pos = cursorRef.current;
        const ch = full[pos];
        const more = pos + 1 < full.length;

  appendBuffer(ch ?? "");
        setCursor(pos + 1);

        if (more) {
          let delay = ch === "\n" ? ms(80) : ms(20 + Math.random() * 12);
          if (/[.,;)]/.test(ch || "")) delay += ms(20);
          timersRef.t = setTimeout(step, delay);
        } else {
          setCursor(0);
          setSegIdx((i) => i + 1);
          timersRef.t = setTimeout(step, ms(80));
        }
        return;
      }

      if (seg.kind === "back") {
        clearTimers();
        if (modeRef.current !== "back") setMode("back");

        let left = typeof seg._left === "number" ? seg._left : seg.count || 1;
        const doBack = () => {
          if (runIdRef.current !== runId) return;
          if (left > 0) {
            writeBuffer(bufferRef.current.slice(0, -1));
            left -= 1;
            seg._left = left;
            timersRef.t = setTimeout(doBack, ms(16 + Math.random() * 8));
          } else {
            delete seg._left;
            setMode("type");
            setSegIdx((i) => i + 1);
            timersRef.t = setTimeout(step, ms(60));
          }
        };
        doBack();
        return;
      }

      if (seg.kind === "pause") {
        clearTimers();
        timersRef.t = setTimeout(() => {
          if (runIdRef.current !== runId) return;
          setSegIdx((i) => i + 1);
          step();
        }, ms(seg.ms || 350));
        return;
      }

      if (seg.kind === "frames") {
        clearTimers();
        const frames = seg.frames || [];
        let fi = 0;

        const baseLines = (bufferRef.current.endsWith("\n") ? bufferRef.current : bufferRef.current + "\n").split("\n");

        timersRef.interval = setInterval(() => {
          if (runIdRef.current !== runId) return clearTimers();
          if (fi >= frames.length) {
            clearTimers();
            setSegIdx((i) => i + 1);
            timersRef.t = setTimeout(step, ms(60));
            return;
          }
          const lines = baseLines.slice();
          lines[lines.length - 1] = frames[fi++];
      writeBuffer(lines.join("\n"));
        }, ms(seg.perFrameMs || 200));
        return;
      }
    };

    const t0 = setTimeout(step, ms(160));
    return () => { runIdRef.current = Symbol("stopped"); clearTimeout(t0); };
  }, [prefersReduced, scenes, speed]);
  // ==== FIN BLOQUE CORRECTO ====

  // Auto-scroll only when rendering via React state (reduced motion path)
  useEffect(() => {
    if (!prefersReduced) return;
    const el = scrollRef.current?.closest("[class*='overflow-auto'], [class*='overflow-scroll']");
    if (!el) return;
    let raf = requestAnimationFrame(() => { el.scrollTop = 1e9; });
    return () => cancelAnimationFrame(raf);
  }, [buffer, prefersReduced]);

  return (
    <div ref={scrollRef} className="relative">
      <div aria-hidden className="rf-scan pointer-events-none" />
      <pre className="rf-pre font-mono text-[12px] sm:text-[13px] leading-6 opacity-90">
        {/* When reduced motion is enabled we render via React state once; otherwise the code is updated directly via codeRef to avoid frequent reconciliations. */}
        {prefersReduced ? (
          <code className="rf-code">
            {buffer.split("\n").map((ln, i) => (
              <span key={i} className={`rf-line` } dangerouslySetInnerHTML={{ __html: highlight(ln, theme) || " " }} />
            ))}
          </code>
        ) : (
          <code ref={codeRef} className="rf-code" />
        )}
      </pre>

      <style>{`
        .rf-pre { position: relative; white-space: pre-wrap; }
        .rf-code { white-space: inherit; }
        .rf-line { display:block; position: relative; padding-left: 10px; border-left: 2px solid transparent; }
        .rf-line.active {
          border-left-color: rgba(251,146,60,.8);
          background: linear-gradient(90deg, rgba(251,146,60,.06), transparent 60%);
        }
        .rf-caret {
          display:inline-block; width:8px; height:1em; margin-left:1px; transform: translateY(2px);
          background: linear-gradient(180deg, #fb923c, #e879f9, #818cf8);
          animation: rfBlink 1s steps(1) infinite, rfHue 6s linear infinite;
        }
        /* Contain layout to reduce reflow impact */
        .rf-pre { contain: content; }
        @keyframes rfBlink { 50% { opacity: 0; } }
        @keyframes rfHue { 0% { filter:hue-rotate(0deg) } 100% { filter:hue-rotate(360deg) } }

        .rf-scan {
          position:absolute; inset:0; background:
            repeating-linear-gradient(180deg, rgba(255,255,255,.03) 0 2px, transparent 2px 4px);
          animation: rfScan 6s linear infinite;
        }
        @keyframes rfScan {
          0% { transform: translateY(-10%); opacity:.30 }
          50% { opacity:.14 }
          100% { transform: translateY(10%); opacity:.30 }
        }

        .tok-kw { font-weight:600; background: linear-gradient(90deg,#fb923c,#e879f9,#818cf8);
          -webkit-background-clip:text; background-clip:text; color: transparent; }
        .tok-str { color: #22c55e; }
        .tok-num { color: #f59e0b; }
        .tok-com { color: #9ca3af; }
        .tok-fn  { color: #60a5fa; }
        .tok-tag { color: #e879f9; }
        .tok-cli { color: #93c5fd; }
        .tok-ok  { color: #34d399; }
      `}</style>
    </div>
  );
}
