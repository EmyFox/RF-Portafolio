import React from 'react'

export default function Footer(){
  return (
    <footer className="bg-base-200 py-6 mt-12">
      <div className="container mx-auto px-6 text-center text-sm text-muted">
        © {new Date().getFullYear()} RocketFox — Portafolio
      </div>
    </footer>
  )
}
