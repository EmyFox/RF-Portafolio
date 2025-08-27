import React from 'react'

export default function Contact(){
  return (
    <section id="contact" className="section">
      <h2 className="text-3xl font-bold mb-4">Contacto</h2>
      <div className="grid md:grid-cols-2 gap-6">
        <form className="space-y-4">
          <input className="input input-bordered w-full" placeholder="Tu nombre" />
          <input className="input input-bordered w-full" placeholder="Tu email" />
          <textarea className="textarea textarea-bordered w-full" placeholder="Mensaje" />
          <button className="btn btn-primary">Enviar</button>
        </form>
        <div>
          <p className="text-muted">También puedes conectar conmigo en redes o ver mi CV.</p>
        </div>
      </div>
    </section>
  )
}
