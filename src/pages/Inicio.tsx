import type { CSSProperties, ReactNode } from 'react'
import { Contacto, Encabezado, Foto, Marquesina, Proceso, Simbolo, nombresPaso } from '../components/Comunes'
import { contacto, demostraciones, herramientas, imagenes, otrosProyectos, type TipoPaso } from '../datos'

const tipos: TipoPaso[] = ['operacion', 'transporte', 'inspeccion', 'almacen']
const github = 'https://github.com/EmyFox'

function Hero() {
  return (
    <section className="hero" aria-labelledby="t-hero">
      <div className="ancho hero-ancho">
        <div className="hero-copia">
          <p className="chip-estado">
            <span className="pulso" aria-hidden="true" />
            Disponible para proyectos y puestos
            <span className="chip-lugar">Xalapa, Veracruz</span>
          </p>

          <h1 className="hero-titular" id="t-hero">
            <span className="linea"><span className="h-serif" style={{ '--i': 0 } as CSSProperties}>Convierto</span></span>
            <span className="linea"><span style={{ '--i': 1 } as CSSProperties}>trámites,</span></span>
            <span className="linea"><span style={{ '--i': 2 } as CSSProperties}>clases y</span></span>
            <span className="linea"><span style={{ '--i': 3 } as CSSProperties}>transmisiones</span></span>
            <span className="linea"><span className="h-final" style={{ '--i': 4 } as CSSProperties}>en software<span className="punto">.</span></span></span>
          </h1>

          <p className="hero-texto">
            Soy ingeniero industrial de la Anáhuac y programador. Trabajo por honorarios con la universidad y
            construyo software para trámites, clases y transmisiones.
          </p>

          <div className="acciones">
            <a className="boton" href="#proyectos">Ver proyectos</a>
            <a className="boton boton-linea" href={contacto.cv}>Descargar CV</a>
          </div>
        </div>

        <div className="hero-figura">
          <div className="hero-disco" aria-hidden="true" />
          <div className="hero-anillo" aria-hidden="true" />
          <Foto imagen={imagenes.retrato} sizes="(min-width: 1000px) 34vw, (min-width: 700px) 44vw, 78vw" prioridad className="hero-retrato" />
          <p className="flotante f1"><b>FastAPI + OBS</b>cabina en vivo</p>
          <p className="flotante f2"><b>Tauri + Rust</b>app de escritorio</p>
        </div>
      </div>

      <dl className="ancho hero-cifras" aria-label="Cifras de mis proyectos">
        <div><dt>licenciaturas en CheckFox</dt><dd>11</dd></div>
        <div><dt>pruebas en OBS FOX</dt><dd>120</dd></div>
        <div><dt>pruebas en Control Escolar</dt><dd>43</dd></div>
        <div><dt>espectadores simultáneos en Semana Leones</dt><dd>200</dd></div>
      </dl>
    </section>
  )
}

function ProcesoSeccion() {
  return (
    <section className="proceso-sec" id="proceso" data-demo="tramite" aria-labelledby="t-proceso">
      <div className="ancho">
        <p className="kicker">01 · Método</p>
        <h2 className="titulo" id="t-proceso">Primero el <em className="serif">proceso</em>, después el código.</h2>
        <p className="entrada max-60">
          Antes de programar dibujo cómo funciona hoy: qué entra, quién lo toca y dónde se atora. Ese diagrama es el
          que se convierte en la interfaz. Elige uno.
        </p>

        <div className="pestanas" role="tablist" aria-label="Ejemplos de procesos convertidos en software">
          {demostraciones.map((d, i) => (
            <button
              key={d.id} type="button" role="tab" id={`pestana-${d.id}`} data-pestana={d.id}
              aria-controls={`panel-${d.id}`} aria-selected={i === 0} tabIndex={i === 0 ? 0 : -1}
            >
              <span className="num" aria-hidden="true">0{i + 1}</span>{d.pestana}
            </button>
          ))}
        </div>

        {demostraciones.map((d, i) => (
          <div
            key={d.id} className="escena" role="tabpanel" id={`panel-${d.id}`} data-panel={d.id}
            aria-labelledby={`pestana-${d.id}`} hidden={i !== 0}
          >
            <div className="navegador-marco tilt">
              <div className="navegador">
                <div className="navegador-barra" aria-hidden="true">
                  <span className="puntos"><i /><i /><i /></span>
                  <span className="navegador-url">{d.barra}</span>
                </div>
                <Foto imagen={d.imagen} sizes="(min-width: 1000px) 56vw, 100vw" />
              </div>
            </div>

            <div className="plano">
              <div className="plano-cab">
                <span className="plano-etiqueta">Diagrama de proceso</span>
                <span className="plano-proyecto">{d.proyecto}</span>
              </div>
              <Proceso pasos={d.pasos} etiqueta={`Proceso de ${d.proyecto}`} />
              <ul className="leyenda" aria-label="Simbología del diagrama">
                {tipos.map((t) => <li key={t}><Simbolo tipo={t} />{nombresPaso[t]}</li>)}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function Chip({ children }: { children: ReactNode }) {
  return <li>{children}</li>
}

function ProyectosSeccion() {
  return (
    <section className="proyectos-sec oscuro" id="proyectos" aria-labelledby="t-proyectos">
      <div className="ancho">
        <p className="kicker">02 · Proyectos</p>
        <h2 className="titulo" id="t-proyectos">Software que ya <em className="serif">usa gente</em>.</h2>

        {/* CheckFox */}
        <article className="caso caso-claro checkfox" data-rev>
          <div className="checkfox-arte">
            <div className="navegador-marco tilt">
              <div className="navegador">
                <div className="navegador-barra" aria-hidden="true">
                  <span className="puntos"><i /><i /><i /></span>
                  <span className="navegador-url">checkfox.online/ingenieria-industrial</span>
                </div>
                <Foto imagen={imagenes.checkfox} sizes="(min-width: 1000px) 48vw, 100vw" />
              </div>
              <div className="movil">
                <Foto imagen={imagenes.checkfoxMovil} sizes="(min-width: 1000px) 12vw, 28vw" />
              </div>
            </div>
          </div>
          <div className="caso-texto">
            <div className="caso-meta"><span className="indice">01</span><span className="pill">EdTech</span></div>
            <h3>CheckFox</h3>
            <p className="entrada">
              Un simulador para preparar el EGEL Plus, el examen con el que se titulan muchos universitarios en México.
              Lo fundé y lo desarrollo desde 2026.
            </p>
            <p>
              Cubre 11 licenciaturas con simulacros cronometrados, práctica por subárea y una explicación para cada
              respuesta. Diseñé la interfaz, la lógica del producto y la estructura de los reactivos en JSON.
            </p>
            <ul className="chips">
              <Chip>React</Chip><Chip>TypeScript</Chip><Chip>JSON</Chip><Chip>11 licenciaturas</Chip>
            </ul>
            <a className="boton" href="https://checkfox.online">Abrir checkfox.online</a>
          </div>
        </article>

        {/* Oficina 3006: dos programas */}
        <p className="kicker kicker-oficina">Oficina 3006 · Preparatoria Abierta, Fuerza Naval del Golfo</p>
        <div className="doble">
          <article className="caso caso-tinta control" data-rev>
            <div className="caso-texto">
              <div className="caso-meta"><span className="indice">02</span><span className="pill pill-naranja">Escritorio</span></div>
              <h3>Control Escolar 3006</h3>
              <p className="entrada">
                La app de escritorio con la que la Oficina 3006 administra alumnos, expedientes con escáner y
                solicitudes de examen, aunque se vaya el internet.
              </p>
              <dl className="espec">
                <div><dt>Entorno</dt><dd>Tauri 2 · Rust · SQLite en modo WAL</dd></div>
                <div><dt>Interfaz</dt><dd>React 19 · TypeScript</dd></div>
                <div><dt>Documentos</dt><dd>ExcelJS · pdf-lib · escáner WIA</dd></div>
                <div><dt>Pruebas</dt><dd>43 unitarias · 3 de Rust · Playwright</dd></div>
              </dl>
              <p>
                Lo difícil fue sincronizar sin perder datos: cada escritura lee, fusiona y guarda en una transacción.
                Un campo vacío nunca pisa uno capturado y los conflictos quedan a la vista para resolverse con un clic.
              </p>
              <a className="boton boton-linea" href={`${github}/control-escolar-3006`}>Ver el código</a>
            </div>
          </article>

          <article className="caso caso-naranja solicitud" data-rev>
            <div className="solicitud-arte">
              <div className="navegador-marco tilt">
                <div className="navegador">
                  <div className="navegador-barra" aria-hidden="true">
                    <span className="puntos"><i /><i /><i /></span>
                    <span className="navegador-url">solicitud3006.online</span>
                  </div>
                  <Foto imagen={imagenes.solicitud} sizes="(min-width: 1000px) 40vw, 100vw" />
                </div>
              </div>
            </div>
            <div className="caso-texto">
              <div className="caso-meta"><span className="indice">03</span><span className="pill">PWA sin conexión</span></div>
              <h3>Solicitud 3006</h3>
              <p className="entrada">
                El otro programa de la misma oficina: convierte la foto de un comprobante de pago en una solicitud de
                examen lista para entregar.
              </p>
              <p>
                Funciona sin conexión y nada sale del teléfono hasta que el alumno decide enviarlo. El PDF siempre cabe
                en una hoja, y se comprueba con cerca de 28 casos límite. React, pdf-lib, Zod y Workbox.
              </p>
              <div className="enlaces-fila">
                <a className="boton boton-tinta" href="https://solicitud3006.online">Abrir la app</a>
                <a className="enlace-simple" href={`${github}/comprobantes-3006`}>Ver el código</a>
              </div>
            </div>
          </article>
        </div>

        {/* OBS FOX */}
        <article className="caso caso-obs" data-rev>
          <div className="obs-arte">
            <div className="monitor tilt">
              <div className="monitor-cab" aria-hidden="true">
                <span className="tally">PGM</span>
                <span>OBS FOX · HUD de partida</span>
              </div>
              <Foto imagen={imagenes.hud} sizes="(min-width: 1000px) 52vw, 100vw" />
            </div>
            <a className="minion-mini" href="/esports/#obsfox" aria-label="Conocer al minion de la cabina en la página de esports">
              <span className="minion-mini-burbuja" aria-hidden="true">¿Me buscas en esports?</span>
              <Foto imagen={imagenes.minion} sizes="(min-width: 1000px) 5rem, 4rem" className="minion-mini-img" />
            </a>
          </div>
          <div className="caso-texto">
            <div className="caso-meta"><span className="indice">04</span><span className="pill pill-rojo">Esports</span></div>
            <h3>OBS FOX</h3>
            <p className="entrada">
              Una cabina para transmitir torneos de League of Legends: controla OBS Studio y dibuja el marcador con
              datos reales de la partida.
            </p>
            <p>
              FastAPI, React, TypeScript y SQLite. 120 pruebas en el servidor, repeticiones instantáneas con la Replay
              API y escenas que se crean solas en OBS.
            </p>
            <div className="enlaces-fila">
              <a className="boton" href="/esports/">Conocer mi trabajo en esports</a>
              <a className="enlace-simple" href={`${github}/gestor-transmisiones-lol`}>Ver el código</a>
            </div>
          </div>
        </article>

        {/* Kairos */}
        <article className="caso caso-claro caso-kairos" data-rev>
          <div className="kairos-tile">
            <div className="kairos-logo">
              <Foto imagen={imagenes.kairos} sizes="(min-width: 1000px) 15vw, 45vw" />
            </div>
          </div>
          <div className="caso-texto">
            <div className="caso-meta"><span className="indice">05</span><span className="pill">Plataforma</span></div>
            <h3>Kairos</h3>
            <p className="entrada">
              Un espacio de trabajo sobre la API de Canvas para la Universidad Anáhuac, Campus Xalapa.
            </p>
            <p>
              Reúne cursos, rúbricas, comentarios, listas de revisión y la producción editorial de cada materia, con
              tablero, calendario y línea de tiempo. La interfaz está hecha en React, Tailwind CSS y Radix UI; el
              servidor es privado.
            </p>
            <div className="enlaces-fila">
              <a className="enlace-simple" href="https://kairosuax.click">Ver el acceso</a>
              <a className="enlace-simple" href={`${github}/kairos-web`}>Ver el código de la interfaz</a>
            </div>
          </div>
        </article>

        {/* Otros */}
        <div className="otros" data-rev>
          <h3 className="otros-titulo">También hice</h3>
          <ul>
            {otrosProyectos.map((p) => (
              <li key={p.nombre}>
                <h4>{p.nombre}</h4>
                <p>{p.texto}</p>
                {p.enlace && <a className="enlace-simple" href={p.enlace.href}>{p.enlace.texto}</a>}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

const puestos: { fecha: string; rol: string; lugar: string; texto: ReactNode; extra?: ReactNode }[] = [
  {
    fecha: '2025 — hoy',
    rol: 'Programador e integrador de contenidos educativos',
    lugar: 'Universidad Anáhuac · por honorarios',
    texto:
      'Adapto contenidos académicos a HTML y CSS responsivo para Canvas, integro PDF, videos y actividades, y programo utilidades que convierten tablas a JSON y muestran una vista previa.',
  },
  {
    fecha: 'Mientras estudiaba',
    rol: 'Programador',
    lugar: 'Oficina 3006 · Preparatoria Abierta, Fuerza Naval del Golfo',
    texto:
      'Desarrollé sus dos programas: Control Escolar 3006, la app de escritorio que administra alumnos, expedientes y solicitudes, y Solicitud 3006, la PWA con la que los alumnos generan y envían su solicitud de examen.',
  },
  {
    fecha: 'Enero — junio 2025',
    rol: 'Servicio social · Tecnologías de la Información',
    lugar: 'Universidad Anáhuac, Campus Xalapa',
    texto: (
      <>
        Documenté equipos y procesos para que cualquiera pudiera usarlos sin llamar a soporte. También produje un{' '}
        <a href="https://www.youtube.com/watch?v=Ej-XLwZi_2I">video sobre Microsoft Authenticator</a>.
      </>
    ),
    extra: (
      <div className="manuales">
        <Foto imagen={imagenes.manualMezclador} sizes="(min-width: 1000px) 11rem, 28vw" />
        <Foto imagen={imagenes.manualProyeccion} sizes="(min-width: 1000px) 11rem, 28vw" />
        <Foto imagen={imagenes.manualScreenbeam} sizes="(min-width: 1000px) 11rem, 28vw" />
      </div>
    ),
  },
  {
    fecha: '2019 — 2024',
    rol: 'Diseño digital y contenidos educativos',
    lugar: 'CEPA Veracruz y Oficina 3006',
    texto: 'Diseño digital por encargo en 2024 y gestión de contenidos educativos de 2019 a 2021.',
  },
  {
    fecha: '2021 — 2026',
    rol: 'Ingeniería Industrial para la Dirección',
    lugar: 'Universidad Anáhuac Veracruz, Campus Xalapa',
    texto: 'Egresé en mayo de 2026. Antes cursé una formación técnica en Informática en Tuxpan, Veracruz.',
  },
]

function Experiencia() {
  return (
    <section id="experiencia" className="experiencia" aria-labelledby="t-experiencia">
      <div className="ancho">
        <p className="kicker">03 · Trayectoria</p>
        <h2 className="titulo" id="t-experiencia">Dónde lo he <em className="serif">aplicado</em>.</h2>
        <ol className="puestos">
          {puestos.map((p) => (
            <li key={p.rol} data-rev>
              <p className="fecha">{p.fecha}</p>
              <div>
                <h3>{p.rol}</h3>
                <p className="lugar">{p.lugar}</p>
                <p>{p.texto}</p>
                {p.extra}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Stack() {
  return (
    <section className="stack oscuro" aria-labelledby="t-stack">
      <div className="ancho stack-rejilla">
        <div className="stack-intro">
          <p className="kicker">04 · Herramientas</p>
          <h2 className="titulo" id="t-stack">Con qué <em className="serif">trabajo</em>.</h2>
          <p className="entrada">
            Programo con agentes de IA y me hago responsable del resultado: reviso, depuro y pruebo el código antes de
            entregarlo.
          </p>
        </div>
        <dl className="stack-lista">
          {herramientas.map((h) => (
            <div key={h.grupo}><dt>{h.grupo}</dt><dd>{h.lista}</dd></div>
          ))}
        </dl>
      </div>
    </section>
  )
}

export default function Inicio() {
  return (
    <>
      <Encabezado />
      <main id="contenido">
        <Hero />
        <Marquesina items={['Aplicaciones web', 'Automatización', 'Escritorio', 'Datos', 'Educación', 'Esports', 'Interfaces']} />
        <ProcesoSeccion />
        <ProyectosSeccion />
        <Experiencia />
        <Stack />
      </main>
      <Contacto
        titulo={<>¿Qué proceso te está <em className="serif">quitando tiempo</em>?</>}
      >
        Cuéntame cómo lo haces hoy. También escríbeme si buscas a alguien para tu equipo: trabajo por honorarios con la
        Anáhuac y estoy abierto a puestos o proyectos.
      </Contacto>
    </>
  )
}
