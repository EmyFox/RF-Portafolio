import type { CSSProperties, ReactNode } from 'react'
import { contacto, type Imagen, type Paso, type TipoPaso } from '../datos'

export function Foto({ imagen, sizes, prioridad = false, className }: {
  imagen: Imagen
  sizes: string
  prioridad?: boolean
  className?: string
}) {
  const ruta = (w: number) => `/img/${imagen.archivo}-${w}.webp`
  return (
    <img
      className={className}
      src={ruta(imagen.anchos[0])}
      srcSet={imagen.anchos.map((w) => `${ruta(w)} ${w}w`).join(', ')}
      sizes={sizes}
      width={imagen.ancho}
      height={imagen.alto}
      alt={imagen.alt}
      loading={prioridad ? 'eager' : 'lazy'}
      decoding="async"
    />
  )
}

function Zorro() {
  return (
    <svg viewBox="4 5 24 23" width="28" height="27" aria-hidden="true">
      <path d="M5 6l7 5.5h8L27 6l-2 11-9 10-9-10z" fill="currentColor" />
    </svg>
  )
}

export function Encabezado({ actual }: { actual?: 'esports' }) {
  return (
    <>
      <a className="saltar" href="#contenido">Saltar al contenido</a>
      <header className="encabezado">
        <div className="ancho">
          <a className="marca" href="/"><Zorro />Emiliano López</a>
          <nav aria-label="Principal">
            <a href="/#proyectos">Proyectos</a>
            <a href="/#experiencia">Experiencia</a>
            <a href="/esports/" aria-current={actual === 'esports' ? 'page' : undefined}>Esports</a>
            <a href="#contacto">Contacto</a>
          </nav>
          <a className="cv" href={contacto.cv}>CV<span className="cv-largo"> en PDF</span></a>
        </div>
      </header>
    </>
  )
}

export function Marquesina({ items }: { items: string[] }) {
  const fila = (oculta: boolean) => (
    <ul aria-hidden={oculta || undefined}>
      {items.map((t) => <li key={t}>{t}</li>)}
    </ul>
  )
  return (
    <div className="marquesina-zona" aria-hidden="true">
      <div className="marquesina">
        {fila(false)}
        {fila(true)}
      </div>
    </div>
  )
}

const formas: Record<TipoPaso, ReactNode> = {
  operacion: <circle cx="16" cy="16" r="12" />,
  transporte: <path d="M3 11h14V4l12 12-12 12v-7H3z" />,
  inspeccion: <path d="M5 5h22v22H5z" />,
  almacen: <path d="M3 5h26L16 28z" />,
}

export const nombresPaso: Record<TipoPaso, string> = {
  operacion: 'Operación',
  transporte: 'Transporte',
  inspeccion: 'Inspección',
  almacen: 'Almacenamiento',
}

export function Simbolo({ tipo }: { tipo: TipoPaso }) {
  return <svg className="simbolo" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">{formas[tipo]}</svg>
}

export function Proceso({ pasos, etiqueta }: { pasos: Paso[]; etiqueta: string }) {
  return (
    <ol className="proceso" aria-label={etiqueta}>
      {pasos.map((paso, i) => (
        <li key={paso.texto} style={{ '--i': i } as CSSProperties}>
          <span className="paso-icono"><Simbolo tipo={paso.tipo} /></span>
          <span className="paso-texto">
            <span className="solo-lector">{nombresPaso[paso.tipo]}: </span>{paso.texto}
          </span>
        </li>
      ))}
    </ol>
  )
}

export function Contacto({ titulo, children }: { titulo: ReactNode; children: ReactNode }) {
  return (
    <footer className="contacto" id="contacto">
      <div className="ancho contacto-cuerpo">
        <p className="kicker">Contacto</p>
        <h2>{titulo}</h2>
        <p className="entrada contacto-entrada">{children}</p>
        <p className="correo">
          <a href={`mailto:${contacto.email}`}>{contacto.email}</a>
          <button type="button" className="copiar" data-copiar={contacto.email} hidden>Copiar correo</button>
          <span className="solo-lector" role="status" data-estado-copia />
        </p>
        <ul className="redes">
          <li><a href={contacto.whatsapp}>WhatsApp <span aria-hidden="true">↗</span></a></li>
          <li><a href={contacto.linkedin}>LinkedIn <span aria-hidden="true">↗</span></a></li>
          <li><a href={contacto.github}>GitHub <span aria-hidden="true">↗</span></a></li>
          <li><a href={contacto.cv}>CV en PDF <span aria-hidden="true">↓</span></a></li>
        </ul>
      </div>
      <p className="ancho pie">© {new Date().getFullYear()} Emiliano López Meza. Xalapa, Veracruz, México.</p>
    </footer>
  )
}
