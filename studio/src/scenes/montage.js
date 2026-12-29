// Le montage : la tête de lecture avance, l'écran change de plan à chaque coupe de la timeline (la même que sur le site).
import { $, E, TAU, carte, clamp, dither, poseSkin, put, rng, seg, skin, step, tons, wave } from '/kit.js'

const T = 8
const PISTES = [
  ['V3', [[34, 12, '#7cc4ff'], [71, 8, '#7cc4ff']]],
  ['V2', [[8, 22, '#3b7cff'], [46, 16, '#3b7cff'], [79, 17, '#3b7cff']]],
  ['V1', [[0, 31, '#2563eb'], [31.6, 28, '#2563eb'], [60.2, 39.8, '#2563eb']]],
  ['A1', [[0, 59.4, 'a'], [60.2, 39.8, 'a']]],
  ['A2', [[12, 30, 'm'], [55, 38, 'm']]],
]
const X = 40
const L = 354
const K = 4.4
// un plan par tronçon de timeline : début, cadrage (échelle, x, y), angle, décor
const PLANS = [
  { d: 0, s: 1, x: 0, y: 6, yaw: 24, fond: '#0d1a3d', sol: '#16285c' },
  { d: 0.08, s: 1.75, x: 6, y: 0, yaw: 14, fond: '#0d1a3d', sol: '#16285c' },
  { d: 0.31, s: 2.3, x: 30, y: -20, yaw: -30, fond: '#3a1218', sol: '#5a1a22' },
  { d: 0.46, pilote: true, fond: '#12151b', sol: '#1b2029' },
  { d: 0.62, s: 1.2, x: 34, y: 4, yaw: -28, fond: '#0f2b22', sol: '#1b4a39' },
  { d: 0.79, s: 0.62, x: -34, y: 12, yaw: 36, fond: '#07080b', sol: '#0d0f14', etoiles: true },
  { d: 0.96, s: 1.2, x: 34, y: 4, yaw: -28, fond: '#0f2b22', sol: '#1b4a39' },
]

export default {
  w: 410,
  h: 330,
  seconds: T,
  lossy: 60,
  html: async ({ icon, img }) => {
    const son = (c) =>
      c === 'a'
        ? 'repeating-linear-gradient(90deg, rgb(74 222 128 / .8) 0 1px, transparent 1px 3px), rgb(74 222 128 / .2)'
        : c === 'm'
          ? 'repeating-linear-gradient(90deg, rgb(124 196 255 / .65) 0 1px, transparent 1px 4px), rgb(124 196 255 / .16)'
          : c
    const alea = rng(9)
    return (
      `<style>
      .mo .ecran { position: absolute; left: 206px; top: 14px; width: 188px; height: 108px; border-radius: 10px; overflow: hidden; border: 1px solid rgb(226 234 248 / .18) }
      .mo .ecran > * { position: absolute }
      .mo .moi img { width: 100% }
      .mo .piste { position: absolute; left: ${X}px; width: ${L}px; height: 11px; border-radius: 3px; background: rgb(255 255 255 / .05) }
      .mo .piste i { position: absolute; top: 0; bottom: 0; border-radius: 3px; border-left: 1px solid rgb(255 255 255 / .35) }
      .mo .nomp { position: absolute; left: 16px; font: 500 8.5px/11px "Geist Mono"; color: var(--encre-2) }
    </style>
    <div class="mo fill">` +
      carte({
        logo: `<span class="fill" style="background:linear-gradient(160deg,#ff5a5f,#c3262c);display:grid;place-items:center"><span style="width:20px;height:20px;color:#fff">${await icon('lucide', 'scissors')}</span></span>`,
        nom: 'Video editing',
        meta: 'Freelance · Fuze III, Recube',
        statut: 'Freelance',
        acc: '#ff6b6b',
        pitch: "I edit videos for Fuze III, and I produce media for Recube, the studio behind Paladium and NationsGlory.",
        scene: `<canvas class="fill pix fondu" style="width:410px;height:214px"></canvas>
          <p class="mono tnum tc abs" style="left:16px;top:52px;font-size:23px;font-weight:600;letter-spacing:-.05em;line-height:1;color:var(--bleu-clair)"></p>
          <p class="meta abs" style="left:17px;top:83px;font-size:8.5px">25 fps · timeline 01</p>
          <p class="meta abs plan" style="left:17px;top:100px;font-size:8.5px;color:#ff8f8f"></p>
          <div class="ecran"><div class="ciel fill"></div><svg class="etoiles fill" width="188" height="108">${Array.from({ length: 34 }, () => `<rect x="${Math.round(alea() * 184)}" y="${Math.round(alea() * 104)}" width="2" height="2" fill="#fff" opacity="${(0.35 + alea() * 0.6).toFixed(2)}"/>`).join('')}<rect x="126" y="16" width="30" height="30" fill="#7cc4ff"/><rect x="132" y="22" width="12" height="6" fill="#3b7cff"/><rect x="140" y="34" width="12" height="6" fill="#3b7cff"/></svg><div class="sol" style="left:0;right:0;bottom:0;height:26px"></div>
            <div class="cam" style="left:94px;top:-14px;width:0;height:0"><div class="perso" style="position:absolute;left:0;top:20px;width:0;height:0;perspective:700px">${skin('/img/fuzeiii.png', K)}</div></div>
            <span class="moi" style="left:52px;top:8px;width:84px">${img('pilote.webp')}</span>
            <svg class="fleche" style="left:20px;top:26px" width="70" height="44" viewBox="0 0 70 44"><path d="M4 32C18 40 34 34 44 22" stroke="#ff2f2f" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M34 12 60 8 50 33Z" fill="#ff2f2f"/></svg>
            <b class="titre txt" style="left:12px;top:36px;font-size:30px;letter-spacing:-.05em;color:#fff">GG.</b></div>
          ${PISTES.map(([n, clips], i) => `<span class="nomp" style="top:${134 + i * 14.4}px">${n}</span><div class="piste" style="top:${134 + i * 14.4}px">${clips.map(([x, w, c]) => `<i style="left:${x}%;width:${w}%;background:${son(c)}"></i>`).join('')}</div>`).join('')}
          <div class="lecture abs" style="left:0;top:128px;width:1.5px;height:80px;background:#ff6b6b"><i style="position:absolute;left:-3.5px;top:-3px;width:8.5px;height:8.5px;background:#ff6b6b;transform:rotate(45deg)"></i></div>`,
      }) +
      '</div>'
    )
  },
  play(root) {
    dither($('.fondu', root), { ramp: tons('#ff4d55', '#07080b', 4, 0.26), blobs: [{ x: 60, y: 60, r: 180, k: 0.8 }, { x: 400, y: 200, r: 130, k: 0.5 }] })
    const cam = $('.cam', root)
    const pad = (n) => String(n).padStart(2, '0')
    return (t) => {
      const u = ((t % T) + T) % T
      // départ au milieu du premier plan rapproché : l'image fixe montre l'astronaute
      const p = (u / T + 0.14) % 1
      $('.lecture', root).style.transform = `translateX(${X + p * L}px)`
      const s = 754 + p * 14
      $('.tc', root).textContent = `00:${pad(Math.floor(s / 60))}:${pad(Math.floor(s % 60))}:${pad(Math.floor((s % 1) * 25))}`
      let k = 0
      PLANS.forEach((q, i) => { if (p >= q.d) k = i })
      const q = PLANS[k]
      $('.plan', root).textContent = `shot ${pad(k + 1)} / ${pad(PLANS.length)}`
      $('.ciel', root).style.background = q.fond
      $('.sol', root).style.background = q.sol
      $('.etoiles', root).style.opacity = q.etoiles ? 1 : k < 2 ? 0.35 : 0
      $('.etoiles', root).querySelectorAll('rect[width="30"],rect[width="12"]').forEach((r) => (r.style.opacity = q.etoiles ? 1 : 0))
      const long = (PLANS[k + 1]?.d ?? 1) - q.d
      const v = clamp((step(p, 1, 80) - q.d) / long)
      cam.style.visibility = q.pilote ? 'hidden' : 'visible'
      $('.moi', root).style.opacity = q.pilote ? 1 : 0
      $('.moi', root).style.transform = `translateY(${2 - 3 * v}px) scale(${1.25 + 0.06 * v})`
      if (!q.pilote) {
        const w = step(u, T, 80) // le personnage bouge une image sur deux
        cam.style.transform = `translate(${q.x}px, ${q.y}px) scale(${q.s * (1 + 0.07 * v)})`
        poseSkin(cam, {
          k: K,
          yaw: q.yaw + 8 * v,
          pitch: -7,
          roll: 0,
          bob: 0.4 * wave(w, T, 4),
          parts: { head: [3, -6 + 10 * v, 0], ra: [-8, 0, 18 + 8 * wave(w, T, 4)], la: [8, 0, -18 - 8 * wave(w, T, 4, 1)], rl: [10, 0, 4], ll: [-8, 0, -4], body: [0, 0, 0] },
        })
      }
      const f = p >= 0.34 && p < 0.46 ? 1 : 0
      put($('.fleche', root), { o: f, x: 5 * Math.sin((u / T) * TAU * 16), s: 0.8 + 0.2 * seg(p, 0.34, 0.36, E.back) })
      const g = p >= 0.71 && p < 0.79 ? 1 : 0
      put($('.txt', root), { o: g, s: 1.5 - 0.5 * seg(p, 0.71, 0.73, E.out), r: -4 })
    }
  },
}
