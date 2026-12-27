import { renderToStaticMarkup } from 'react-dom/server'
import type { ReactElement } from 'react'
import { SITIO, contacto } from './datos'
import Inicio from './pages/Inicio'
import Esports from './pages/Esports'
import NoEncontrada from './pages/NoEncontrada'

type Pagina = {
  ruta: string
  titulo: string
  descripcion: string
  og: string
  ogAlt: string
  color: string
  clase: string
  indexar: boolean
  icono: { href: string; tipo: string; apple: string }
  datos?: object
  vista: ReactElement
}

const iconoZorro = { href: '/favicon.svg', tipo: 'image/svg+xml', apple: '/apple-touch-icon.png' }

const persona = {
  '@type': 'Person',
  '@id': `${SITIO}/#emiliano`,
  name: contacto.nombre,
  alternateName: ['Emiliano López', 'EmyFox'],
  url: `${SITIO}/`,
  image: `${SITIO}/img/emiliano-448.webp`,
  email: `mailto:${contacto.email}`,
  jobTitle: 'Desarrollador web y de automatización',
  address: { '@type': 'PostalAddress', addressLocality: 'Xalapa', addressRegion: 'Veracruz', addressCountry: 'MX' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Universidad Anáhuac Veracruz, Campus Xalapa' },
  worksFor: { '@type': 'CollegeOrUniversity', name: 'Universidad Anáhuac' },
  knowsLanguage: ['es', 'en'],
  knowsAbout: ['React', 'TypeScript', 'Python', 'FastAPI', 'Tauri', 'Canvas LMS', 'Automatización de procesos', 'OBS Studio'],
  sameAs: [contacto.github, contacto.linkedin],
}

const paginas: Record<string, Pagina> = {
  '/index.html': {
    ruta: '/',
    titulo: 'Emiliano López Meza | Desarrollador web y automatización en Xalapa',
    descripcion:
      'Desarrollador web en Xalapa, Veracruz. Creo plataformas educativas, apps de escritorio y automatizaciones con React, TypeScript y Python. Proyectos, código y CV.',
    og: '/og-inicio.png',
    ogAlt: 'Emiliano López Meza, desarrollo web y automatización',
    color: '#eaf1e6',
    clase: 'inicio',
    indexar: true,
    icono: iconoZorro,
    datos: {
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'WebSite', '@id': `${SITIO}/#sitio`, url: `${SITIO}/`, name: contacto.nombre, inLanguage: 'es-MX' },
        {
          '@type': 'ProfilePage', '@id': `${SITIO}/#perfil`, url: `${SITIO}/`, inLanguage: 'es-MX',
          isPartOf: { '@id': `${SITIO}/#sitio` }, mainEntity: persona,
        },
        {
          '@type': 'WebApplication', name: 'CheckFox', url: 'https://checkfox.online/',
          applicationCategory: 'EducationalApplication', operatingSystem: 'Web', creator: { '@id': `${SITIO}/#emiliano` },
        },
      ],
    },
    vista: <Inicio />,
  },
  '/esports/index.html': {
    ruta: '/esports/',
    titulo: 'Producción de esports y overlays para OBS | Emiliano López',
    descripcion:
      'Casteo, producción y software para torneos de League of Legends. Conoce OBS FOX, mi cabina con HUD en vivo, repeticiones y control de OBS Studio.',
    og: '/og-esports.png',
    ogAlt: 'Emiliano López: casteo, produzco y programo la transmisión',
    color: '#ff5a1f',
    clase: 'esports',
    indexar: true,
    icono: { href: '/minion-icon.png', tipo: 'image/png', apple: '/minion-icon-180.png' },
    datos: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${SITIO}/` },
            { '@type': 'ListItem', position: 2, name: 'Esports', item: `${SITIO}/esports/` },
          ],
        },
        {
          '@type': 'SoftwareSourceCode', name: 'OBS FOX', codeRepository: `${contacto.github}/gestor-transmisiones-lol`,
          programmingLanguage: ['Python', 'TypeScript'], author: persona,
        },
      ],
    },
    vista: <Esports />,
  },
  '/404.html': {
    ruta: '/404.html',
    titulo: 'Página no encontrada | Emiliano López Meza',
    descripcion: 'Esta página no existe.',
    og: '/og-inicio.png',
    ogAlt: 'Emiliano López Meza',
    color: '#eaf1e6',
    clase: 'inicio',
    indexar: false,
    icono: iconoZorro,
    vista: <NoEncontrada />,
  },
}

function Cabecera({ p }: { p: Pagina }) {
  const url = SITIO + p.ruta
  return (
    <>
      <title>{p.titulo}</title>
      <link rel="icon" href={p.icono.href} type={p.icono.tipo} />
      <link rel="apple-touch-icon" href={p.icono.apple} />
      <meta name="description" content={p.descripcion} />
      {p.indexar ? <link rel="canonical" href={url} /> : <meta name="robots" content="noindex" />}
      <meta name="author" content={contacto.nombre} />
      <meta name="theme-color" content={p.color} />
      <meta property="og:type" content={p.ruta === '/' ? 'profile' : 'website'} />
      <meta property="og:locale" content="es_MX" />
      <meta property="og:site_name" content={contacto.nombre} />
      <meta property="og:title" content={p.titulo} />
      <meta property="og:description" content={p.descripcion} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={SITIO + p.og} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={p.ogAlt} />
      <meta name="twitter:card" content="summary_large_image" />
      {p.datos && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(p.datos).replace(/</g, '\\u003c') }}
        />
      )}
    </>
  )
}

export function renderizar(ruta: string, plantilla: string): string {
  const p = paginas[ruta] ?? paginas['/404.html']
  const cabecera = renderToStaticMarkup(<Cabecera p={p} />)
  const cuerpo = renderToStaticMarkup(<body className={p.clase}>{p.vista}</body>)
  return plantilla.replace('<!--head-->', () => cabecera).replace('<!--app-->', () => cuerpo)
}
