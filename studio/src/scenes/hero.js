// L'en-tête du profil : la tête de Pilote, et les logos des projets qui lui tournent autour.
import { $, $$, E, TAU, blinks, caretOn, dither, lerp, poseHead, pulse, put, seg, step, tons, typed, voxelHead, wave } from '/kit.js'

const T = 7.8
const ROLES = ['freelance developer', 'video editor for Fuze III', 'maker of UsageMeter and IsItVibed', 'leader of the FuzeFaction']
const LOGOS = ['usagemeter.webp', 'isitvibed.svg', 'fuzefaction.webp', 'pilotehost.svg', 'obscontrol.webp', 'pilotefx.svg', 'pilotesupport.svg', 'grandutility.svg', 'arubasaver.svg']

const CX = 640
const CY = 134
const RX = 164
const RY = 52
const ORBITE = 176 // hauteur du centre de l'orbite : devant, elle passe sous le visage

export default {
  w: 830,
  h: 300,
  seconds: T,
  cs: 6,
  scale: 1.5,
  lossy: 45,
  html: ({ img }) => `
    <style>
      .hero .t { font-size: 66px; line-height: .9 }
      .hero .role { font-size: 14px; color: var(--bleu-clair); height: 20px; white-space: pre }
      .hero .orb { position: absolute; left: 0; top: 0; width: 38px; height: 38px; margin: -19px 0 0 -19px; border-radius: 24%; overflow: hidden }
      .hero .orb::after { content: ""; position: absolute; inset: 0; border-radius: inherit; border: 1px solid rgb(255 255 255 / .16) }
      .hero .orb img { width: 100%; height: 100% }
      .hero .orb i { position: absolute; inset: 0; background: #0f1217 }
      .hero .arriere { z-index: 1 } .hero .tete { z-index: 2 } .hero .avant { z-index: 3 } .hero .bulle { z-index: 4 }
    </style>
    <article class="case hero fill">
      <div class="grille" style="mask-image:radial-gradient(circle at 78% 40%,#000,transparent 62%)"></div>
      <canvas class="fill pix" style="width:830px;height:300px"></canvas>
      <div class="abs" style="left:32px;top:30px"><span class="etiquette"><i class="point"></i>Open to freelance work</span></div>
      <div class="abs" style="left:32px;top:78px">
        <h1 class="titre t">Pilote<br>Production<span style="color:var(--bleu)">.</span></h1>
        <p class="mono role" style="margin-top:20px"><span style="color:var(--encre-3)">&gt; </span><span class="txt"></span><i class="caret" style="background:var(--bleu)"></i></p>
      </div>
      <p class="meta abs" style="left:32px;bottom:28px">Strasbourg · coding since 2019 · pilotecode.com</p>
      <div class="arriere fill"></div>
      <div class="tete abs" style="left:${CX - 62}px;top:${CY - 70}px">${voxelHead(124)}</div>
      <div class="avant fill">${LOGOS.map((l) => `<span class="orb">${img(l)}<i></i></span>`).join('')}</div>
      <p class="bulle" style="left:${CX + 34}px;top:22px;--qx:16px">Hi, I'm Pilote.</p>
    </article>`,
  play(root) {
    const canvas = $('canvas', root)
    const ramp = tons('#3b7cff', '#0f1217', 5, 0.52)
    const orbs = $$('.orb', root)
    const back = $('.arriere', root)
    const front = $('.avant', root)
    const txt = $('.txt', root)
    const caret = $('.caret', root)
    const slot = T / ROLES.length
    return (t) => {
      const s2 = step(t, T, 16)
      dither(canvas, {
        ramp,
        gain: 0.95,
        blobs: [
          { x: CX + 14 * wave(s2, T, 1), y: CY - 16 + 8 * wave(s2, T, 1, 1.2), r: 236, k: 1.05 },
          { x: 800, y: 300 + 10 * wave(s2, T, 1, 2), rx: 220, ry: 120, k: 0.4 },
        ],
      })

      // la tête : elle flotte, regarde autour d'elle, et fait un tour complet
      const spin = 360 * seg(t, 5.3, 6.5, E.inOut)
      $('.tete', root).style.transform = `translateY(${-6 * wave(t, T, 3)}px)`
      poseHead(root, { rx: -14 + 5 * wave(t, T, 2, 0.6), ry: -22 + 16 * wave(t, T, 1) + spin, blink: blinks(t, [1.1, 3.4, 3.7, 7.2]) })

      // les logos : une orbite inclinée, devant puis derrière la tête (un tour par boucle)
      orbs.forEach((el, i) => {
        const a = (i / orbs.length + t / T) * TAU + 0.35
        const depth = Math.sin(a) // -1 : au fond, 1 : devant
        const host = depth < 0 ? back : front
        if (el.parentNode !== host) host.append(el)
        const s = lerp(0.62, 1.06, (depth + 1) / 2)
        el.style.transform = `translate(${CX + Math.cos(a) * RX}px, ${ORBITE + depth * RY}px) scale(${s})`
        el.style.zIndex = Math.round((depth + 1) * 50)
        el.lastElementChild.style.opacity = lerp(0.62, 0, (depth + 1) / 2)
      })

      // les rôles, tapés puis effacés
      // (décalés : la première image du GIF montre déjà un rôle entier)
      const now = (t + 0.8) % T
      const k = Math.floor(now / slot) % ROLES.length
      const u = now % slot
      const shown = u < 0.7 ? seg(u, 0.05, 0.7, E.lin) : 1 - seg(u, slot - 0.3, slot, E.lin)
      txt.textContent = typed(ROLES[k], shown)
      caret.style.opacity = shown > 0.99 && !caretOn(t) ? 0 : 1

      const b = pulse(t, 0.9, 1.3, 4.6, 4.85, E.back)
      put($('.bulle', root), { o: Math.min(1, b), s: 0.8 + 0.2 * b, y: 6 * (1 - b) })
    }
  },
}
