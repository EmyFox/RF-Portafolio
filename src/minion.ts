import { AnimationMixer, Box3, LoopOnce, PerspectiveCamera, Scene, Vector3, WebGLRenderer, type AnimationAction } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

export type MinionVivo = { apagar: () => void; atacar: () => boolean }

/**
 * Monta al minion caster (modelo real del cliente de LoL convertido con lol2gltf)
 * dentro de `lienzo` y reproduce su animación idle. Este módulo se carga aparte,
 * solo cuando la persona invoca al minion.
 */
export async function montarMinion(lienzo: HTMLElement): Promise<MinionVivo> {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
  renderer.setClearColor(0x000000, 0)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  const canvas = renderer.domElement
  canvas.setAttribute('aria-hidden', 'true')
  lienzo.appendChild(canvas)

  const escena = new Scene()
  const camara = new PerspectiveCamera(24, 0.83, 1, 4000)

  let mixer: AnimationMixer
  let idle!: AnimationAction
  let ataque: AnimationAction | null = null
  try {
    const gltf = await new GLTFLoader().loadAsync('/models/minion-ranged.glb')
    escena.add(gltf.scene)
    mixer = new AnimationMixer(gltf.scene)
    const clipIdle = gltf.animations.find((a) => /idle/i.test(a.name)) ?? gltf.animations[0]
    if (!clipIdle) throw new Error('El modelo del minion no tiene animaciones.')
    const accionIdle = mixer.clipAction(clipIdle)
    if (!accionIdle) throw new Error('No se pudo cargar la animación del minion.')
    idle = accionIdle
    idle.play()
    const clipAtaque = gltf.animations.find((a) => /attack/i.test(a.name))
    if (clipAtaque) {
      ataque = mixer.clipAction(clipAtaque)
      ataque.setLoop(LoopOnce, 1)
      ataque.clampWhenFinished = true
    }
    mixer.addEventListener('finished', (evento) => {
      if (evento.action !== ataque) return
      ataque?.fadeOut(0.14)
      idle.reset().fadeIn(0.14).play()
    })
    mixer.setTime(0.55)
    gltf.scene.updateMatrixWorld(true)
  } catch (error) {
    renderer.dispose()
    canvas.remove()
    throw error
  }

  // Encuadre calculado con el tamaño real del modelo.
  escena.updateMatrixWorld(true)
  const caja = new Box3().setFromObject(escena)
  const tam = caja.getSize(new Vector3())
  const centro = caja.getCenter(new Vector3())
  const aspecto = 850 / 1023
  const distancia = (Math.max(tam.y * 0.5, (tam.x / aspecto) * 0.5) / Math.tan((camara.fov * Math.PI) / 360)) * 1.16
  camara.position.set(centro.x, centro.y + tam.y * 0.015, centro.z + distancia)
  camara.lookAt(centro.x, centro.y - tam.y * 0.02, centro.z)

  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)')
  let anterior = performance.now()
  let raf = 0
  let visible = true
  let apagado = false

  const medir = () => {
    const r = lienzo.getBoundingClientRect()
    const ancho = Math.max(1, Math.round(r.width))
    const alto = Math.max(1, Math.round(r.height))
    renderer.setSize(ancho, alto, false)
    camara.aspect = ancho / alto
    camara.updateProjectionMatrix()
  }
  const pintar = () => { if (!apagado) renderer.render(escena, camara) }
  const cuadro = () => {
    raf = 0
    if (apagado || !visible || document.hidden || quieto.matches) return
    const ahora = performance.now()
    const delta = Math.min((ahora - anterior) / 1000, 0.05)
    anterior = ahora
    raf = requestAnimationFrame(cuadro)
    mixer.update(delta)
    pintar()
  }
  const despertar = () => {
    if (apagado || raf || quieto.matches || !visible || document.hidden) return
    anterior = performance.now()
    raf = requestAnimationFrame(cuadro)
  }

  const redimension = new ResizeObserver(() => { medir(); pintar(); despertar() })
  redimension.observe(lienzo)
  const visibilidad = new IntersectionObserver(([entrada]) => {
    visible = entrada.isIntersecting
    if (visible) despertar()
  })
  visibilidad.observe(lienzo)
  document.addEventListener('visibilitychange', despertar)
  const alCambiarMovimiento = () => {
    if (quieto.matches) {
      cancelAnimationFrame(raf)
      raf = 0
      mixer.setTime(0.55)
      pintar()
    } else despertar()
  }
  quieto.addEventListener('change', alCambiarMovimiento)

  medir()
  pintar()
  despertar()

  return {
    atacar() {
      if (!ataque || apagado || quieto.matches) return false
      idle.fadeOut(0.06)
      ataque.reset().fadeIn(0.05).play()
      return true
    },
    apagar() {
      apagado = true
      cancelAnimationFrame(raf)
      redimension.disconnect()
      visibilidad.disconnect()
      document.removeEventListener('visibilitychange', despertar)
      quieto.removeEventListener('change', alCambiarMovimiento)
      escena.traverse((obj) => {
        const malla = obj as unknown as {
          geometry?: { dispose(): void }
          material?: { dispose(): void; map?: { dispose(): void } } | { dispose(): void; map?: { dispose(): void } }[]
        }
        malla.geometry?.dispose()
        const materiales = Array.isArray(malla.material) ? malla.material : malla.material ? [malla.material] : []
        for (const material of materiales) {
          material.map?.dispose()
          material.dispose()
        }
      })
      renderer.dispose()
      canvas.remove()
    },
  }
}
