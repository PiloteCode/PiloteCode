// pilotecode.com : la liste des produits de l'accueil, un ouvert à la fois, et Pilote à son bureau.
// Le personnage vient des rendus Blender du site (pilotecode.com, studio/pilote) : 60 images de 6 secondes, rangées sur une planche.
import { $, $$, carte, dither, seg, step, tons, wave } from '/kit.js'

const T = 6
const PLANCHE = { images: 60, colonnes: 10, l: 355, h: 392 }
const ECHELLE = 0.5
const PRODUITS = [
  ['UsageMeter', 'AI limits', 'usagemeter.webp'],
  ['IsItVibed', 'AI detector', 'isitvibed.svg'],
  ['FuzeFaction', 'Bot and site', 'fuzefaction.webp'],
  ['PiloteHost', 'Hosting panel', 'pilotehost.svg'],
  ['PiloteSupport', 'Live chat', 'pilotesupport.svg'],
  ['OBSControl', 'OBS and Claude', 'obscontrol.webp'],
]
const RANG = 26

export default {
  w: 410,
  h: 330,
  seconds: T,
  cs: 10,
  lossy: 70,
  html: ({ img }) =>
    `<style>
      .pc .liste { position: absolute; left: 16px; top: 39px; width: 204px; height: ${RANG * PRODUITS.length + 12}px; padding: 6px; overflow: hidden }
      .pc .choix { position: absolute; left: 6px; right: 6px; top: 6px; height: ${RANG}px; border-radius: 7px; background: rgb(59 124 255 / .24) }
      .pc .rang { position: relative; height: ${RANG}px; display: flex; align-items: center; gap: 8px; padding: 0 9px; font-size: 11.5px; font-weight: 600; letter-spacing: -.01em }
      .pc .rang img { width: 16px; height: 16px; border-radius: 4px; object-fit: contain }
      .pc .rang span { margin-left: auto; font-size: 10px; font-weight: 400; letter-spacing: 0; color: var(--encre-2) }
      .pc .pilote { position: absolute; right: 10px; bottom: 6px; width: ${PLANCHE.l * ECHELLE}px; height: ${PLANCHE.h * ECHELLE}px; background: url(/img/pilote-bureau.webp) 0 0 / ${PLANCHE.colonnes * PLANCHE.l * ECHELLE}px auto }
    </style>
    <div class="pc fill">` +
    carte({
      logo: '<svg viewBox="0 0 8 8" shape-rendering="crispEdges"><rect width="8" height="8" fill="#b6b6b6"/><rect width="8" height="1" fill="#c8c8c8" opacity=".55"/><rect x="1" y="4" width="1" height="2" fill="#050505"/><rect x="6" y="4" width="1" height="2" fill="#050505"/><rect x="3" y="6" width="2" height="1" fill="#050505"/></svg>',
      nom: 'pilotecode.com',
      meta: 'My site · Next.js 16, Blender',
      pitch: 'Every project I have made, my GitHub and Claude figures, and how to hire me for code or a video edit.',
      scene: `<canvas class="fill pix" style="width:410px;height:214px"></canvas>
        <div class="panneau liste"><div class="choix"></div>${PRODUITS.map(([nom, genre, logo]) => `<div class="rang">${img(logo)}${nom}<span>${genre}</span></div>`).join('')}</div>
        <div class="pilote"></div><img src="/img/pilote-bureau.webp" alt="" style="position:absolute;width:1px;height:1px;opacity:0">`,
    }) +
    '</div>',
  play(root) {
    const canvas = $('canvas', root)
    const ramp = tons('#3b7cff', '#07080b', 5, 0.46)
    const choix = $('.choix', root)
    const rangs = $$('.rang', root)
    const pilote = $('.pilote', root)
    const dernier = PRODUITS.length - 1
    return (t) => {
      const s = step(t, T, 6)
      dither(canvas, { ramp, blobs: [{ x: 318 + 8 * wave(s, T, 1), y: 110, r: 170, k: 1 }, { x: 0, y: 214, rx: 150, ry: 90, k: 0.35 + 0.1 * wave(s, T, 1, 1) }] })
      // un produit par seconde ; au bout de la liste, on remonte au premier
      const n = Math.floor(t + 1e-6) % PRODUITS.length
      const passe = seg((t + 1e-6) % 1, 0.7, 1)
      choix.style.transform = `translateY(${(n === dernier ? n * (1 - passe) : n + passe) * RANG}px)`
      rangs.forEach((r, i) => (r.style.color = i === n ? '#fff' : ''))
      const i = Math.floor((t / T) * PLANCHE.images + 1e-6) % PLANCHE.images
      pilote.style.backgroundPosition = `${-(i % PLANCHE.colonnes) * PLANCHE.l * ECHELLE}px ${-Math.floor(i / PLANCHE.colonnes) * PLANCHE.h * ECHELLE}px`
    }
  },
}
