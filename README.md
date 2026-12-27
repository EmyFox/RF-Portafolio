# Portafolio de Emiliano López Meza

Sitio en producción: https://emilianolopez.click

Dos páginas, inicio y `/esports/`, escritas en React y TypeScript y convertidas a HTML estático durante el build. El navegador no descarga React: solo 2.3 KB de JavaScript para las pestañas, el botón de copiar correo y la inclinación de las tarjetas. Los estilos son CSS propio sin framework.

## Uso

```bash
npm install
npm run dev        # desarrollo (recarga en vivo)
npm run build      # revisa tipos y genera dist/
npm run preview    # sirve dist/ localmente
```

## Dónde editar

| Qué | Archivo |
|---|---|
| Contacto, procesos, herramientas, proyectos cortos e imágenes | `src/datos.ts` |
| Portada: hero, método, proyectos, trayectoria, herramientas | `src/pages/Inicio.tsx` |
| Página de esports: OBS FOX, Semana Leones, SIGAD | `src/pages/Esports.tsx` |
| Encabezado, contacto, marquesina, diagrama de proceso | `src/components/Comunes.tsx` |
| Pestañas, inclinación y copiar correo | `src/main.ts` |
| Título, descripción, Open Graph y datos estructurados | `src/render.tsx` |
| Diseño completo: colores, tipografía, animaciones y responsive | `src/estilos.css` |
| CV | `public/CV-Emiliano-Lopez-Meza.pdf` (conserva el nombre al reemplazarlo) |
| Imágenes sociales | `public/og-inicio.png` y `public/og-esports.png` (1200 × 630) |
| Minion 3D (código que lo monta y reproduce su idle) | `src/minion.ts` |
| Modelo del minion | `public/models/minion-ranged.glb` (exportado con `lol2gltf`) |

## El minion de la cabina

En la página de esports, sobre la esquina inferior derecha del monitor de OBS FOX, vive un minion caster azul. Primero se ve un póster WebP con una animación CSS ligera; al hacer clic se carga bajo demanda `src/minion.ts` (three.js + `GLTFLoader` + el GLB de 609 KB) y se reproduce su animación `idle` real. Un segundo clic lo guarda y libera el canvas. Si el equipo prefiere menos movimiento (`prefers-reduced-motion`), se muestra un solo cuadro fijo. El mismo minion aparece en pequeño en la tarjeta de OBS FOX del inicio y enlaza a `/esports/#obsfox`; la página de esports usa su icono como favicon (`public/minion-icon.png`).

El minion es el modelo real del cliente de League of Legends; League of Legends es marca de Riot Games y el sitio no está afiliado a Riot Games. Para cambiar de modelo basta con reemplazar el GLB (misma ruta) o ajustar la ruta en `src/minion.ts`.

## Imágenes

Viven en `public/img/` en WebP y con el ancho en el nombre (`nombre-800.webp`). Cada entrada de `imagenes` en `src/datos.ts` declara sus anchos disponibles y sus dimensiones. Para una captura nueva: expórtala en dos tamaños (por ejemplo 800 y 1600 px de ancho) y agrega la entrada.

## Publicación

El sitio está en Netlify (plan gratuito). `netlify.toml` define el build, la carpeta `dist`, los encabezados de seguridad y la caché. La página `404.html` se muestra sola en cualquier ruta inexistente.

## Pendientes de contenido

- Capturas reales de Kairos y de Control Escolar 3006 (hoy se usan el logotipo y una ficha técnica).
- Nuevas secciones o casos se agregan en `Inicio.tsx` o `Esports.tsx` y, si son páginas nuevas, en `src/render.tsx`, `vite.config.ts` y `public/sitemap.xml`.

## Estructura

```text
├── index.html · 404.html          Entradas del sitio (el build las rellena)
├── src/
│   ├── render.tsx                 Render estático por ruta: HTML, metadatos, JSON-LD
│   ├── pages/                     Inicio.tsx · Esports.tsx · NoEncontrada.tsx
│   ├── components/Comunes.tsx     Encabezado, contacto, marquesina, diagrama
│   ├── datos.ts                   Contacto, procesos, proyectos, herramientas e imágenes
│   ├── main.ts                    Pestañas, copiar correo e inclinación de tarjetas
│   ├── minion.ts                  Minion 3D bajo demanda (three.js + GLTFLoader)
│   └── estilos.css                Diseño completo (CSS propio, sin framework)
├── public/                        CV, imágenes WebP, og-*.png, modelo GLB, sitemap y robots
├── vite.config.ts                 Build estático (MPA) y plugin de render
├── netlify.toml                   Cabeceras de seguridad y caché
└── package.json
```

## Créditos y terceros

- El modelo del minion pertenece a League of Legends (Riot Games); este sitio
  **no está afiliado a Riot Games**. Ver [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
- Fuentes Archivo e Instrument Serif (SIL OFL); React, Vite, three.js y
  TypeScript conservan sus licencias.

## Licencia

**Uso con permiso — todos los derechos reservados.** Ver [`LICENSE`](LICENSE) y
[`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md). El código se publica para
consulta y evaluación; cualquier uso, copia, modificación o despliegue con otra
identidad requiere autorización previa y por escrito del autor.
