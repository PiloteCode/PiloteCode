// Outils communs aux scènes. Tout est une fonction du temps : aucune horloge, aucun hasard non semé.

export const TAU = Math.PI * 2
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const lerp = (a, b, p) => a + (b - a) * p

/** Courbes d'animation, avec les noms de GSAP (les mêmes que sur le site). */
export const E = {
  lin: (p) => p,
  inOut: (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
  out: (p) => 1 - Math.pow(1 - p, 3),
  in: (p) => p * p * p,
  expo: (p) => (p >= 1 ? 1 : 1 - Math.pow(2, -10 * p)),
  back: (p) => 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2),
  sine: (p) => 0.5 - Math.cos(Math.PI * p) / 2,
}

/** Avancement de 0 à 1 entre deux instants. */
export const seg = (t, a, b, ease = E.inOut) => ease(clamp((t - a) / (b - a)))
/** 0 → 1 → 1 → 0 : monte entre a et b, redescend entre c et d. */
export const pulse = (t, a, b, c, d, up = E.expo, down = E.inOut) => seg(t, a, b, up) * (1 - seg(t, c, d, down))
/** Onde périodique : k tours par boucle, pour finir là où on a commencé. */
export const wave = (t, T, k = 1, phase = 0) => Math.sin((t / T) * TAU * k + phase)

export function rng(seed = 1) {
  let s = seed >>> 0
  return () => {
    s = (s + 0x6d2b79f5) >>> 0
    let x = Math.imul(s ^ (s >>> 15), 1 | s)
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296
  }
}

export const $ = (sel, root = document) => root.querySelector(sel)
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)]

/** Pose un état : opacité, décalage, échelle, rotation. */
export function put(el, { o, x = 0, y = 0, s = 1, r = 0, sx, sy } = {}) {
  if (o !== undefined) {
    el.style.opacity = o
    el.style.visibility = o <= 0.001 ? 'hidden' : 'visible'
  }
  el.style.transform = `translate(${x}px, ${y}px) rotate(${r}deg) scale(${sx ?? s}, ${sy ?? s})`
}

export const typed = (text, p) => text.slice(0, Math.round(clamp(p) * text.length))
export const caretOn = (t) => Math.floor(t * 2) % 2 === 0

/** Le temps par paliers (k par boucle) : un fond qui se redessine rarement pèse bien moins lourd dans un GIF. */
export const step = (t, T, k = 16) => ((Math.floor((t / T) * k + 1e-6) % k) / k) * T

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)

/**
 * Le tramage du site (Bayer 4 × 4) : des nappes de lumière rendues en gros pixels.
 * `ramp` : couleurs du plus sombre au plus clair ; plusieurs tons donnent un halo sans dégradé lisse.
 */
export function dither(canvas, { blobs, ramp, px = 4, gain = 1 }) {
  const w = Math.ceil(canvas.clientWidth / px)
  const h = Math.ceil(canvas.clientHeight / px)
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w
    canvas.height = h
  }
  const ctx = canvas.getContext('2d')
  const img = ctx.createImageData(w, h)
  const d = img.data
  const cols = ramp.map(hexa)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let v = 0
      for (const b of blobs) {
        const dx = (x * px - b.x) / (b.rx ?? b.r)
        const dy = (y * px - b.y) / (b.ry ?? b.r)
        const q = 1 - (dx * dx + dy * dy)
        if (q > 0) v += q * q * (b.k ?? 1)
      }
      const level = Math.floor(clamp(v * gain) * cols.length + BAYER[(y & 3) * 4 + (x & 3)]) - 1
      if (level < 0) continue
      const c = cols[Math.min(level, cols.length - 1)]
      const i = (y * w + x) * 4
      d[i] = c[0]
      d[i + 1] = c[1]
      d[i + 2] = c[2]
      d[i + 3] = c[3]
    }
  }
  ctx.putImageData(img, 0, 0)
}

function hexa(c) {
  const n = c.replace('#', '')
  return [0, 2, 4, 6].map((i) => (i < n.length ? parseInt(n.slice(i, i + 2), 16) : 255))
}

/** Mélange deux couleurs hexadécimales. */
export function mix(a, b, p) {
  const x = hexa(a)
  const y = hexa(b)
  return `rgb(${[0, 1, 2].map((i) => Math.round(lerp(x[i], y[i], p))).join(' ')})`
}

/** Tons d'un halo, du fond vers la couleur. */
export function tons(color, base = '#0f1217', n = 4, max = 0.62) {
  const x = hexa(base)
  const y = hexa(color)
  return Array.from({ length: n }, (_, i) => {
    const p = ((i + 1) / n) * max
    return '#' + [0, 1, 2].map((k) => Math.round(lerp(x[k], y[k], p)).toString(16).padStart(2, '0')).join('')
  })
}

const FACES = [
  ['front', 'translateZ(var(--h))', '#b6b6b6'],
  ['back', 'rotateY(180deg) translateZ(var(--h))', '#9c9c9c'],
  ['right', 'rotateY(90deg) translateZ(var(--h))', '#a3a3a3'],
  ['left', 'rotateY(-90deg) translateZ(var(--h))', '#aaaaaa'],
  ['top', 'rotateX(90deg) translateZ(var(--h))', '#cdcdcd'],
  ['bottom', 'rotateX(-90deg) translateZ(var(--h))', '#7d7d7d'],
]

/** La tête de Pilote en vrai cube 3D, comme dans le hero du site. */
export function voxelHead(size) {
  return `<div class="vh" style="position:relative;width:${size}px;height:${size}px;perspective:900px">
    <div class="vh-cube" style="position:absolute;inset:0;transform-style:preserve-3d;--h:${size / 2}px">${FACES.map(
      ([k, tr, bg]) => `<span style="position:absolute;inset:0;backface-visibility:hidden;transform:${tr};background:${bg}">${
        k === 'front'
          ? `<svg viewBox="0 0 8 8" shape-rendering="crispEdges" style="width:100%;height:100%"><rect class="vh-eye" x="1" y="4" width="1" height="2" fill="#050505"/><rect class="vh-eye" x="6" y="4" width="1" height="2" fill="#050505"/><rect x="3" y="6" width="2" height="1" fill="#050505"/></svg>`
          : ''
      }</span>`,
    ).join('')}</div></div>`
}

/** Oriente la tête ; `blink` de 0 (yeux ouverts) à 1 (fermés). */
export function poseHead(root, { rx, ry, blink = 0 }) {
  $('.vh-cube', root).style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`
  for (const eye of $$('.vh-eye', root)) {
    eye.style.transformOrigin = '0 5.2px'
    eye.style.transform = `scaleY(${1 - 0.88 * blink})`
  }
}

/** Clignements aux instants donnés (secondes). */
export const blinks = (t, times) => Math.max(0, ...times.map((b) => pulse(t, b, b + 0.07, b + 0.1, b + 0.22, E.lin, E.lin)))

/** Pavés d'un skin Minecraft 64 × 64 (même patron que le visualiseur de fuzefaction.fr). */
const PARTS = [
  { key: 'body', u: 16, v: 16, w: 8, h: 12, d: 4, ou: 16, ov: 32, inf: 0.25, pivot: [0, 8, 0], c: [0, 14, 0] },
  { key: 'rl', u: 0, v: 16, w: 4, h: 12, d: 4, ou: 0, ov: 32, inf: 0.25, pivot: [-2, 20, 0], c: [-2, 26, 0] },
  { key: 'll', u: 16, v: 48, w: 4, h: 12, d: 4, ou: 0, ov: 48, inf: 0.25, pivot: [2, 20, 0], c: [2, 26, 0] },
  { key: 'ra', u: 40, v: 16, w: 4, h: 12, d: 4, ou: 40, ov: 32, inf: 0.25, pivot: [-5, 10, 0], c: [-6, 14, 0] },
  { key: 'la', u: 32, v: 48, w: 4, h: 12, d: 4, ou: 48, ov: 48, inf: 0.25, pivot: [5, 10, 0], c: [6, 14, 0] },
  { key: 'head', u: 0, v: 0, w: 8, h: 8, d: 8, ou: 32, ov: 0, inf: 0.5, pivot: [0, 8, 0], c: [0, 4, 0] },
]
const SHADE = { front: 1, side: 0.8, back: 0.7, top: 1.12, bottom: 0.55 }

export function skin(url, k) {
  const px = (n) => `${n * k}px`
  const box = (u, v, w, h, d, inf) => {
    const W = w + 2 * inf
    const H = h + 2 * inf
    const D = d + 2 * inf
    return [
      ['front', u + d, v + d, w, h, W, H, `translateZ(${px(D / 2)})`],
      ['back', u + 2 * d + w, v + d, w, h, W, H, `rotateY(180deg) translateZ(${px(D / 2)})`],
      ['side', u, v + d, d, h, D, H, `rotateY(-90deg) translateZ(${px(W / 2)})`],
      ['side', u + d + w, v + d, d, h, D, H, `rotateY(90deg) translateZ(${px(W / 2)})`],
      ['top', u + d, v, w, d, W, D, `rotateX(90deg) translateZ(${px(H / 2)})`],
      ['bottom', u + d + w, v, w, d, W, D, `rotateX(-90deg) translateZ(${px(H / 2)})`],
    ]
      .map(([sh, tu, tv, a, b, A, B, tr]) => {
        const sx = A / a
        const sy = B / b
        return `<i style="position:absolute;width:${px(A)};height:${px(B)};left:${px(-A / 2)};top:${px(-B / 2)};background:url(${url}) ${px(-tu * sx)} ${px(-tv * sy)}/${px(64 * sx)} ${px(64 * sy)};image-rendering:pixelated;backface-visibility:hidden;filter:brightness(${SHADE[sh]});transform:${tr}"></i>`
      })
      .join('')
  }
  return `<div class="sk-world" style="position:absolute;left:0;top:0;width:0;height:0;transform-style:preserve-3d">${PARTS.map(
    (p) =>
      `<div data-part="${p.key}" style="position:absolute;transform-style:preserve-3d;transform-origin:0 0;left:${px(p.pivot[0])};top:${px(p.pivot[1])}"><div style="position:absolute;transform-style:preserve-3d;left:${px(p.c[0] - p.pivot[0])};top:${px(p.c[1] - p.pivot[1])}">${box(p.u, p.v, p.w, p.h, p.d, 0)}${box(p.ou, p.ov, p.w, p.h, p.d, p.inf)}</div></div>`,
  ).join('')}</div>`
}

export function poseSkin(root, { yaw = 0, pitch = 0, roll = 0, bob = 0, k = 1, parts = {} }) {
  $('.sk-world', root).style.transform = `translate3d(0,${bob * k}px,0) rotateX(${pitch}deg) rotateY(${yaw}deg) rotateZ(${roll}deg)`
  for (const [key, r] of Object.entries(parts)) {
    $(`[data-part="${key}"]`, root).style.transform = `rotateX(${r[0] ?? 0}deg) rotateY(${r[1] ?? 0}deg) rotateZ(${r[2] ?? 0}deg)`
  }
}

export const CURSEUR = `<svg class="curseur" viewBox="0 0 24 24"><path d="M5 2.5v17l4.6-4.2 2.9 6.4 3-1.3-2.9-6.3h6.3z" fill="#fff" stroke="#07080b" stroke-width="1.6" stroke-linejoin="round"/></svg>`

/** Gabarit d'une carte moyenne (410 × 330). */
export const carte = ({ logo, nom, meta, pitch, statut = 'Online', point = 'var(--vert)', scene, acc = '#3b7cff', logoStyle = '' }) => `
  <article class="case projet fill" style="--acc:${acc}">
    <div class="scene">${scene}</div>
    <span class="etiquette statut"><i class="point" style="background:${point}"></i>${statut}</span>
    <div class="pied">
      <div class="ident"><span class="logo" style="${logoStyle}">${logo}</span><div><div class="titre nom">${nom}</div><div class="meta">${meta}</div></div></div>
      <p class="pitch">${pitch}</p>
    </div>
  </article>`
