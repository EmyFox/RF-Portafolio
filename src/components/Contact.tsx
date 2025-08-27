import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Mail, Github, Linkedin, Calendar, FileText, Copy, Check, Download, Share2,
} from "lucide-react";

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const email = "hola@rocketfox.dev";
  const github = "https://github.com/rocketfox";
  const linkedin = "https://linkedin.com/in/rocketfox";
  const agenda = "https://cal.com/rocketfox/30min"; // o tu link real
  const cvUrl = "/cv.pdf"; // pon aquí tu CV real

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  const downloadVCard = () => {
    const vcard = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      "N:;RocketFox;;;",
      "FN:RocketFox",
      "ORG:RocketFox",
      "TITLE:Frontend Engineering",
      `EMAIL;TYPE=INTERNET:${email}`,
      "URL:https://rocketfox.dev",
      "NOTE:Contacto directo sin formulario.",
      "END:VCARD",
    ].join("\n");
    const blob = new Blob([vcard], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "rocketfox.vcf";
    a.click();
    URL.revokeObjectURL(url);
  };

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.07 } },
  };
  const item = {
    hidden: { y: 10, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { duration: 0.4, ease: "easeOut" } },
  };

  return (
    <section id="contact" className="relative py-16">
      {/* fondo sutil */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(40rem_20rem_at_50%_-10%,rgba(59,130,246,.08),transparent)]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-6">
        <div className="mb-8">
          <h2 className="text-3xl md:text-4xl font-black tracking-tight">Contacto</h2>
          <p className="mt-2 text-sm text-neutral-content/70">
            Sin formularios. Conecta directo por correo, redes o agenda una llamada.
          </p>
        </div>

        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {/* Card: Email directo */}
          <motion.article variants={item} className="card overflow-hidden rounded-2xl border border-white/10 bg-base-200/60 backdrop-blur">
            <div className="h-1 w-full bg-gradient-to-r from-primary/50 via-secondary/40 to-accent/40" />
            <div className="card-body gap-4">
              <div className="flex items-center gap-2">
                <span className="inline-grid h-10 w-10 place-items-center rounded-xl bg-base-100 ring-1 ring-white/10">
                  <Mail className="h-5 w-5" />
                </span>
                <h3 className="text-base font-semibold">Correo directo</h3>
              </div>
              <p className="text-sm text-neutral-content/80">
                Respuesta rápida. Incluye contexto del proyecto si puedes.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <a href={`mailto:${email}`} className="btn btn-primary btn-sm gap-2">
                  <Mail className="h-4 w-4" /> Escribir correo
                </a>
                <button onClick={() => copy(email)} className="btn btn-ghost btn-sm gap-2" aria-live="polite">
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? "Copiado" : "Copiar email"}
                </button>
                <a href={`mailto:${email}?subject=Proyecto&body=Hola RocketFox, ...`} className="btn btn-ghost btn-sm gap-2">
                  <Share2 className="h-4 w-4" /> Plantilla
                </a>
              </div>
            </div>
          </motion.article>

          {/* Card: Redes */}
          <motion.article variants={item} className="card overflow-hidden rounded-2xl border border-white/10 bg-base-200/60 backdrop-blur">
            <div className="h-1 w-full bg-gradient-to-r from-secondary/50 via-accent/40 to-primary/40" />
            <div className="card-body gap-4">
              <div className="flex items-center gap-2">
                <span className="inline-grid h-10 w-10 place-items-center rounded-xl bg-base-100 ring-1 ring-white/10">
                  <Github className="h-5 w-5" />
                </span>
                <h3 className="text-base font-semibold">Redes profesionales</h3>
              </div>
              <p className="text-sm text-neutral-content/80">
                Código, caso de estudios y trayectoria.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <a href={github} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm gap-2" aria-label="GitHub">
                  <Github className="h-4 w-4" /> GitHub
                </a>
                <a href={linkedin} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm gap-2" aria-label="LinkedIn">
                  <Linkedin className="h-4 w-4" /> LinkedIn
                </a>
              </div>
            </div>
          </motion.article>

          {/* Card: Agenda / Reunión */}
          <motion.article variants={item} className="card overflow-hidden rounded-2xl border border-white/10 bg-base-200/60 backdrop-blur">
            <div className="h-1 w-full bg-gradient-to-r from-accent/50 via-primary/40 to-secondary/40" />
            <div className="card-body gap-4">
              <div className="flex items-center gap-2">
                <span className="inline-grid h-10 w-10 place-items-center rounded-xl bg-base-100 ring-1 ring-white/10">
                  <Calendar className="h-5 w-5" />
                </span>
                <h3 className="text-base font-semibold">Agenda una llamada</h3>
              </div>
              <p className="text-sm text-neutral-content/80">
                15–30 min para alinear objetivos y tiempos. Sin compromiso.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <a href={agenda} target="_blank" rel="noreferrer" className="btn btn-primary btn-sm gap-2">
                  <Calendar className="h-4 w-4" /> Ver disponibilidad
                </a>
                <a href={`${agenda}?utm_source=site`} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">
                  Alternativas
                </a>
              </div>
            </div>
          </motion.article>

          {/* Card: Documentos (CV + vCard) */}
          <motion.article variants={item} className="card overflow-hidden rounded-2xl border border-white/10 bg-base-200/60 backdrop-blur md:col-span-2 lg:col-span-1">
            <div className="h-1 w-full bg-gradient-to-r from-primary/40 via-info/40 to-secondary/40" />
            <div className="card-body gap-4">
              <div className="flex items-center gap-2">
                <span className="inline-grid h-10 w-10 place-items-center rounded-xl bg-base-100 ring-1 ring-white/10">
                  <FileText className="h-5 w-5" />
                </span>
                <h3 className="text-base font-semibold">Archivos</h3>
              </div>
              <p className="text-sm text-neutral-content/80">
                Descarga rápida de CV y tarjeta de contacto.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <a href={cvUrl} className="btn btn-ghost btn-sm gap-2" target="_blank" rel="noreferrer">
                  <Download className="h-4 w-4" /> CV (PDF)
                </a>
                <button onClick={downloadVCard} className="btn btn-ghost btn-sm gap-2">
                  <Download className="h-4 w-4" /> vCard (.vcf)
                </button>
              </div>
            </div>
          </motion.article>
        </motion.div>

        {/* Cinta inferior */}
        <div className="mt-8 rounded-xl border border-white/10 bg-base-200/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-neutral-content/70">
            <span>
              Respondo en ~24h. Si es urgente, pon <strong>[URGENTE]</strong> en el asunto del correo.
            </span>
            <a href={`mailto:${email}?subject=URGENTE — Proyecto&body=Contexto:`} className="btn btn-ghost btn-xs">
              Enviar urgente
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
