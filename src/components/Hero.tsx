import React from 'react'
import { motion } from 'framer-motion'

export default function Hero(){
  return (
    <header className="section">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <motion.div initial={{ x:-50, opacity:0 }} animate={{ x:0, opacity:1 }} transition={{ duration:0.6 }}>
          <h1 className="text-4xl md:text-6xl font-extrabold">Hola, soy <span className="text-primary">RocketFox</span></h1>
          <p className="mt-4 text-lg text-muted">Diseñador y desarrollador frontend creando experiencias limpias, accesibles y con rendimiento.</p>
          <div className="mt-6 flex gap-3">
            <a href="#projects" className="btn btn-primary">Ver proyectos</a>
            <a href="#contact" className="btn btn-ghost">Trabajar juntos</a>
          </div>
        </motion.div>
        <motion.div className="hidden md:block" initial={{ scale:0.9, opacity:0 }} animate={{ scale:1, opacity:1 }} transition={{ duration:0.6 }}>
          <div className="w-full h-64 rounded-lg card-transparent shadow-lg flex items-center justify-center">
            <div className="text-center">
              <div className="inline-block p-6 rounded-full bg-gradient-to-r from-primary to-secondary text-white">🚀</div>
              <p className="mt-4 text-sm text-muted">UI previews and case studies</p>
            </div>
          </div>
        </motion.div>
      </div>
    </header>
  )
}
