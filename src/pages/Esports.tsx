import type { CSSProperties } from 'react'
import { Contacto, Encabezado, Foto, Proceso } from '../components/Comunes'
import { imagenes, procesos } from '../datos'

const funciones = [
  {
    titulo: 'HUD con datos de la partida',
    texto: 'Marcador, objetivos, inhibidores y los diez jugadores ordenados por rol, con objetos, hechizos y KDA.',
  },
  {
    titulo: 'Repetición instantánea',
    texto: 'Detecta la primera sangre, rebobina, hace zoom a la jugada y regresa al directo detrás de una cortinilla.',
  },
  {
    titulo: 'Avisos de jugadas',
    texto: 'Pentakills, dragones, barones y objetivos robados entran en cola para que no se encimen.',
  },
  {
    titulo: 'Escenas del evento',
    texto: 'Previa con cuenta regresiva, draft, mesa de análisis, casters, pausa y patrocinadores, creadas en OBS desde el panel.',
  },
  {
    titulo: 'Cabina con atajos',
    texto: 'Previa y programa lado a lado. Las teclas del 1 al 9 eligen escena y Enter la manda al aire.',
  },
  {
    titulo: 'Todo en tu equipo',
    texto: 'Los datos viven en SQLite y las credenciales se quedan en la computadora. No depende de una nube.',
  },
]

export default function Esports() {
  return (
    <>
      <Encabezado actual="esports" />
      <main id="contenido">
        <section className="es-hero" aria-labelledby="t-es">
          <div className="ancho">
            <p className="es-kicker">
              <span className="es-vivo"><i aria-hidden="true" />Esports</span>
              Casteo · Producción · Software
            </p>
            <h1 id="t-es">
              <span className="linea"><span style={{ '--i': 0 } as CSSProperties}>Casteo,</span></span>
              <span className="linea"><span style={{ '--i': 1 } as CSSProperties}>produzco</span></span>
              <span className="linea"><span className="h-serif" style={{ '--i': 2 } as CSSProperties}>y programo</span></span>
              <span className="linea"><span style={{ '--i': 3 } as CSSProperties}>la transmisión</span></span>
            </h1>
            <p className="entrada es-entrada">
              Empecé narrando League of Legends en torneos de la Anáhuac. Hoy desarrollo el software con el que se
              opera la cabina.
            </p>
            <dl className="es-datos">
              <div><dt>espectadores simultáneos en línea</dt><dd>200</dd></div>
              <div><dt>asistentes en el ID Center</dt><dd>40</dd></div>
              <div><dt>pruebas en OBS FOX</dt><dd>120</dd></div>
              <div><dt>año de Semana Leones</dt><dd>2023</dd></div>
            </dl>
          </div>
        </section>

        <figure className="es-portada">
          <Foto imagen={imagenes.leonesPantalla} sizes="100vw" prioridad />
          <figcaption className="es-placa">
            <span className="es-pgm"><i aria-hidden="true" />Evento</span>
            <span>
              <b>Semana Leones 2023</b>
              <small>Torneo de League of Legends · ID Center, Xalapa</small>
            </span>
          </figcaption>
        </figure>

        <section className="es-obs oscuro" id="obsfox" aria-labelledby="t-obsfox">
          <div className="ancho">
            <p className="kicker kicker-rojo">01 · Software</p>
            <div className="es-titulo">
              <h2 id="t-obsfox">OBS FOX</h2>
              <div>
                <p className="entrada">
                  Un panel local que controla OBS Studio, lee la partida desde el cliente de League of Legends y dibuja
                  los gráficos al aire.
                </p>
                <p className="es-enlace-fila">
                  <a className="boton" href="https://github.com/EmyFox/gestor-transmisiones-lol">Ver el código en GitHub</a>
                </p>
              </div>
            </div>

            <figure className="monitor monitor-grande tilt" data-rev>
              <div className="monitor-cab" aria-hidden="true">
                <span className="tally">PGM</span>
                <span>OBS FOX · HUD de partida</span>
                <span className="monitor-reloj">00:21:50</span>
              </div>
              <Foto imagen={imagenes.hud} sizes="(min-width: 1360px) 1280px, 100vw" />
              <figcaption>HUD de OBS FOX con equipos y datos de prueba sobre un fondo sintético.</figcaption>
              <div className="minion" data-minion data-estado="poster">
                <span className="minion-burbuja" data-minion-burbuja aria-hidden="true">¡Toca para invocarme!</span>
                <button type="button" className="minion-boton" data-minion-boton aria-label="Invocar en 3D al minion caster de la cabina">
                  <Foto imagen={imagenes.minion} sizes="(min-width: 1000px) 9rem, 6rem" className="minion-poster" />
                  <span className="minion-lienzo" data-minion-lienzo aria-hidden="true" />
                  <span className="minion-cargando" aria-hidden="true">Invocando…</span>
                  <span className="minion-etiqueta" aria-hidden="true"><i className="minion-punto" />3D</span>
                </button>
                <button type="button" className="minion-cerrar" data-minion-cerrar aria-label="Guardar al minion de la cabina">×</button>
              </div>
            </figure>

            <div className="es-proceso" data-rev>
              <Proceso pasos={procesos.transmision} etiqueta="Proceso de una transmisión con OBS FOX" />
            </div>

            <ul className="funciones">
              {funciones.map((f, i) => (
                <li key={f.titulo} data-rev>
                  <span className="num" aria-hidden="true">0{i + 1}</span>
                  <h3>{f.titulo}</h3>
                  <p>{f.texto}</p>
                </li>
              ))}
            </ul>

            <p className="es-tecnica">
              El servidor está hecho en Python con FastAPI y tiene 120 pruebas. El panel usa React y TypeScript. El
              draft parte de lol-pick-ban-ui, un proyecto abierto de RCVolus con licencia MIT. El minion de la cabina
              es el modelo real del cliente de League of Legends; League of Legends es marca de Riot Games y este
              sitio no está afiliado a Riot Games.
            </p>
          </div>
        </section>

        <section className="es-leones" aria-labelledby="t-leones">
          <div className="ancho">
            <p className="kicker">02 · Evento</p>
            <div className="es-titulo">
              <h2 id="t-leones">Semana <em className="serif">Leones</em> 2023</h2>
              <div>
                <p className="entrada">
                  Organicé la transmisión del torneo de League of Legends, configuré OBS y narré las partidas.
                </p>
                <p>
                  Tuvimos un promedio de 200 espectadores simultáneos en línea y 40 asistentes en el ID Center, dentro
                  de las actividades deportivas de la CONADEIP.
                </p>
              </div>
            </div>
            <div className="es-galeria">
              <figure>
                <div className="foto-marco"><Foto imagen={imagenes.leonesCabina} sizes="(min-width: 1000px) 62vw, 100vw" /></div>
                <figcaption>Cabina de la transmisión</figcaption>
              </figure>
              <figure>
                <div className="foto-marco"><Foto imagen={imagenes.leonesPublico} sizes="(min-width: 1000px) 34vw, 100vw" /></div>
                <figcaption>Público en el ID Center</figcaption>
              </figure>
              <figure>
                <div className="foto-marco"><Foto imagen={imagenes.leonesEquipo} sizes="(min-width: 1360px) 1280px, 100vw" /></div>
                <figcaption>Jugadores y organizadores</figcaption>
              </figure>
            </div>
          </div>
        </section>

        <section className="es-sigad oscuro" aria-labelledby="t-sigad">
          <div className="ancho es-sigad-rejilla">
            <div>
              <p className="kicker kicker-rojo">03 · Cronometraje</p>
              <h2 id="t-sigad">Cronómetros <em className="serif">para SIGAD</em></h2>
              <p className="entrada">
                Un panel para llevar varias rondas a la vez en torneos de cartas y juegos de mesa en Xalapa.
              </p>
              <p>
                Cada mesa o juego tiene su propio reloj, con pausa, reinicio y cambio de ronda. El tiempo aparece al
                instante en las pantallas del local o como gráfico dentro de OBS.
              </p>
              <ul className="chips"><li>Python</li><li>PyQt6</li><li>Flask</li><li>HTML en vivo</li></ul>
            </div>
            <figure className="es-sigad-foto tilt" data-rev>
              <div className="foto-marco"><Foto imagen={imagenes.sigad} sizes="(min-width: 1000px) 56vw, 100vw" /></div>
              <figcaption>Panel de SIGAD, dos relojes al mismo tiempo.</figcaption>
            </figure>
          </div>
        </section>
      </main>
      <Contacto titulo={<>¿Tienes un <em className="serif">torneo</em> en puerta?</>}>
        Escríbeme con la fecha, el juego y el número de equipos. Puedo ayudarte con la producción, los gráficos o el
        casteo.
      </Contacto>
    </>
  )
}
