import { contacto } from '../datos'

export default function NoEncontrada() {
  return (
    <main className="ancho no-encontrada">
      <h1>Esta página no existe</h1>
      <p className="entrada">Puede que el enlace haya cambiado con el rediseño del sitio.</p>
      <div className="acciones">
        <a className="boton" href="/">Ir al inicio</a>
        <a className="boton secundario" href={`mailto:${contacto.email}`}>Escribirme</a>
      </div>
    </main>
  )
}
