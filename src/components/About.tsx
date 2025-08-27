import React from 'react'

export default function About(){
  return (
    <section id="about" className="section">
      <h2 className="text-3xl font-bold mb-4">Sobre mí</h2>
      <div className="grid md:grid-cols-2 gap-6 items-center">
        <p className="text-muted">Soy un desarrollador apasionado por interfaces limpias y rendimiento. Me gusta transformar ideas en productos digitales que la gente disfrute usar.</p>
        <div>
          <ul className="list-disc list-inside">
            <li>Frontend: React, Vite, TypeScript</li>
            <li>Diseño: Figma, Tailwind</li>
            <li>Animaciones: Framer Motion</li>
          </ul>
        </div>
      </div>
    </section>
  )
}
