import React from 'react'
import { FaGithub, FaLinkedin } from 'react-icons/fa'

export default function Navbar(){
  return (
    <nav className="w-full navbar bg-base-200/60 sticky top-0 z-40 backdrop-blur-sm">
      <div className="container mx-auto px-6">
        <div className="flex-1">
          <a className="btn btn-ghost normal-case text-xl">RocketFox</a>
        </div>
        <div className="flex-none gap-3">
          <a href="#projects" className="btn btn-ghost">Proyectos</a>
          <a href="#about" className="btn btn-ghost">Sobre mí</a>
          <a href="#contact" className="btn btn-primary">Contacto</a>
          <a className="btn btn-ghost" href="#" aria-label="github"><FaGithub /></a>
          <a className="btn btn-ghost" href="#" aria-label="linkedin"><FaLinkedin /></a>
        </div>
      </div>
    </nav>
  )
}
