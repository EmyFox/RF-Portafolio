// Lógica de cliente: pestañas, inclinación de tarjetas y copiar correo.

const escena = document.querySelector<HTMLElement>('[data-demo]')
const pestanas = [...document.querySelectorAll<HTMLButtonElement>('[data-pestana]')]

function activar(pestana: HTMLButtonElement) {
  const id = pestana.dataset.pestana!
  for (const p of pestanas) {
    const activa = p === pestana
    p.setAttribute('aria-selected', String(activa))
    p.tabIndex = activa ? 0 : -1
  }
  document.querySelectorAll<HTMLElement>('[data-panel]').forEach((panel) => {
    panel.hidden = panel.dataset.panel !== id
  })
  if (escena) escena.dataset.demo = id
}

pestanas.forEach((pestana, i) => {
  pestana.addEventListener('click', () => activar(pestana))
  pestana.addEventListener('keydown', (e) => {
    const destino = {
      ArrowRight: (i + 1) % pestanas.length,
      ArrowLeft: (i - 1 + pestanas.length) % pestanas.length,
      Home: 0,
      End: pestanas.length - 1,
    }[e.key]
    if (destino === undefined) return
    e.preventDefault()
    pestanas[destino].focus()
    activar(pestanas[destino])
  })
})

const punteroFino = window.matchMedia('(hover: hover) and (pointer: fine)')
const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)')

for (const el of document.querySelectorAll<HTMLElement>('.tilt')) {
  el.addEventListener('pointermove', (e) => {
    if (!punteroFino.matches || sinMovimiento.matches) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    el.style.setProperty('--ry', `${((x - 0.5) * 7).toFixed(2)}deg`)
    el.style.setProperty('--rx', `${((0.5 - y) * 7).toFixed(2)}deg`)
    el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`)
    el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`)
  })
  el.addEventListener('pointerleave', () => {
    for (const k of ['--rx', '--ry', '--mx', '--my']) el.style.removeProperty(k)
  })
}

const minion = document.querySelector<HTMLElement>('[data-minion]')

if (minion) {
  const boton = minion.querySelector<HTMLButtonElement>('[data-minion-boton]')!
  const lienzo = minion.querySelector<HTMLElement>('[data-minion-lienzo]')!
  const burbuja = minion.querySelector<HTMLElement>('[data-minion-burbuja]')!
  const cerrar = minion.querySelector<HTMLButtonElement>('[data-minion-cerrar]')
  const etiqueta = boton.getAttribute('aria-label') ?? 'Invocar en 3D al minion caster de la cabina'
  let vivo: { apagar: () => void; atacar: () => boolean } | null = null
  let ocupado = false
  let relojBurbuja = 0

  const decir = (texto: string, ms: number) => {
    burbuja.textContent = texto
    minion.dataset.burbuja = '1'
    clearTimeout(relojBurbuja)
    relojBurbuja = window.setTimeout(() => { delete minion.dataset.burbuja }, ms)
  }

  const guardar = (mensaje: string) => {
    if (!vivo) return
    vivo.apagar()
    vivo = null
    minion.dataset.estado = 'poster'
    boton.setAttribute('aria-label', etiqueta)
    decir(mensaje, 2600)
  }

  boton.addEventListener('click', async () => {
    if (ocupado) return
    if (vivo) {
      const golpe = vivo.atacar()
      if (golpe) {
        decir('¡Pum!', 1000)
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          boton.animate(
            [{ transform: 'none' }, { transform: 'translateY(-6px) scale(1.05) rotate(-3deg)' }, { transform: 'none' }],
            { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' },
          )
        }
      }
      return
    }
    ocupado = true
    minion.dataset.estado = 'cargando'
    decir('Invocando…', 20000)
    try {
      const { montarMinion } = await import('./minion')
      vivo = await montarMinion(lienzo)
      minion.dataset.estado = 'activo'
      boton.setAttribute('aria-label', 'Hacer atacar al minion de la cabina')
      decir('¡Listo para la cabina! Tócame para atacar', 4200)
    } catch (error) {
      console.warn('El minion no pudo entrar a la cabina', error)
      minion.dataset.estado = 'poster'
      decir('El minion no pudo entrar a la cabina', 3400)
    } finally {
      ocupado = false
    }
  })

  cerrar?.addEventListener('click', () => guardar('Nos vemos en la siguiente partida'))
}

const copiar = document.querySelector<HTMLButtonElement>('[data-copiar]')
const estado = document.querySelector<HTMLElement>('[data-estado-copia]')

if (copiar && navigator.clipboard) {
  const original = copiar.textContent
  let espera = 0
  copiar.hidden = false
  copiar.addEventListener('click', async () => {
    let mensaje = 'Correo copiado'
    try {
      await navigator.clipboard.writeText(copiar.dataset.copiar!)
    } catch {
      mensaje = 'No se pudo copiar'
    }
    copiar.textContent = mensaje
    if (estado) estado.textContent = mensaje
    clearTimeout(espera)
    espera = window.setTimeout(() => {
      copiar.textContent = original
      if (estado) estado.textContent = ''
    }, 2000)
  })
}
