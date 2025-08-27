import React from 'react'

const demoProjects = [
  { title: 'Landing Page UI', desc: 'Landing moderno con animations', tags: ['React', 'Tailwind'] },
  { title: 'E-commerce demo', desc: 'UI de tienda con carrito', tags: ['React', 'TypeScript'] },
  { title: 'Mini-game', desc: 'Juego casual para web', tags: ['Canvas', 'JS'] }
]

export default function Projects(){
  return (
    <section id="projects" className="section">
      <h2 className="text-3xl font-bold mb-6">Proyectos destacados</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {demoProjects.map((p)=> (
          <article key={p.title} className="card card-compact p-6 shadow-lg">
            <div>
              <h3 className="font-semibold text-lg">{p.title}</h3>
              <p className="text-sm text-muted mt-2">{p.desc}</p>
            </div>
            <div className="mt-4 flex gap-2">
              {p.tags.map(t=> <span key={t} className="badge badge-outline">{t}</span>)}
            </div>
            <div className="mt-4">
              <a className="btn btn-sm btn-primary">Ver</a>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
