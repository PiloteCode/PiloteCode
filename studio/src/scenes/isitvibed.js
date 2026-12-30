// IsItVibed : des sites vendus comme des courses passent en caisse. Le tapis avance d'un article, s'arrête, le scanner donne son verdict.
// Les produits sont les photos de la page d'accueil du projet (dépôt IsItVibed, dossier studio/).
import { $, $$, E, clamp, put, seg } from '/kit.js'

const GOODS = [
  // image, largeur, hauteur, marge du pied, agrandissement, nom, score, verdict, rappel
  ['landing-crunch', 301, 353, 6, 1, 'Landing Crunch', 99, 'AI did it all'],
  ['blog', 209, 160, 8, 1.2, 'Blog, homemade', 3, 'Made by hand'],
  ['saas', 150, 183, 9, 1.24, 'SaaS in a can', 89, 'Used AI'],
  ['appli-fragile', 291, 181, 9, 1.02, 'Fragile app', 94, 'Recall: OpenAI key', true],
  ['vitrine', 156, 388, 17, 0.84, 'Shop site', 0, 'Made by hand'],
  ['portfolio', 143, 331, 11, 0.96, 'Portfolio, half-skimmed', 47, 'Probably used AI'],
  ['boutique', 202, 321, 14, 0.98, 'Web shop, 2012', 8, 'Made by hand'],
]
const N = GOODS.length
const PAS = 1.3 // secondes par article
const T = N * PAS
const U = 0.455 // points de la photo → pixels
const P = 146 // écart entre deux articles
const OEIL = 706
const SOL = 311

export default {
  w: 830,
  h: 360,
  seconds: T,
  cs: 6,
  scale: 1.25,
  lossy: 80,
  html: async ({ img }) => `
    <style>
      @font-face { font-family: League; src: url(/img/isitvibed/league.woff2) }
      .iv { background: #c8f751; color: #121212; --trait: rgb(18 18 18 / .14) }
      .iv .league { font-family: League; font-weight: 400; line-height: .92; letter-spacing: -.005em }
      .iv .art { position: absolute; left: 0; bottom: ${360 - SOL}px; will-change: transform }
      .iv .art img { display: block; width: 100%; transform-origin: 50% 97% }
      .iv .prix { position: absolute; display: grid; place-content: center; width: 45px; height: 45px; border: 3px solid #121212; border-radius: 50%; background: #fff; font: 26px/1 League }
      .iv .prix.non { background: #d92d15; border-color: #fff; color: #fff }
      .iv .ecran { position: absolute; left: ${OEIL - 85}px; top: 14px; width: 170px; height: 281px }
      .iv .dalle { position: absolute; left: 11.4%; right: 11.4%; top: 7.8%; height: 29.6%; display: flex; flex-direction: column; justify-content: center; text-align: center; color: #fff; border-radius: 3px; overflow: hidden }
      .iv .dalle b { font: 48px/.95 League; color: #c8f751 }
      .iv .dalle small { font-size: 9px; line-height: 1.3; opacity: .75; white-space: nowrap }
      .iv .dalle strong { font-size: 10px; line-height: 1.3; font-weight: 600; white-space: nowrap }
    </style>
    <article class="case iv fill">
      <div class="abs" style="left:28px;top:24px;width:560px">
        <div style="display:flex;align-items:center;gap:12px"><span class="logo" style="width:44px;height:44px;border-radius:22%">${img('isitvibed.svg')}</span><span style="font-size:27px;font-weight:700;letter-spacing:-.03em">IsItVibed</span><span style="border:2px solid #121212;border-radius:4px;padding:3px 7px;font-size:11px;font-weight:600">Beta</span></div>
        <p class="league" style="margin-top:12px;font-size:50px">May contain traces of AI</p>
      </div>
      <div class="ecran">${img('isitvibed/ecran.webp').replace('<img', '<img style="width:100%"')}<div class="dalle"><small></small><b></b><strong></strong></div></div>
      <div class="abs" style="left:0;right:0;top:294px;height:32px;overflow:hidden"><div class="tapis" style="position:absolute;inset:0 -100px 0 0;background:url(/img/isitvibed/tapis.webp) 0 0/86.4px 32px repeat-x"></div></div>
      <i class="abs feu" style="left:${OEIL - 40}px;top:132px;width:80px;height:184px;background:#d92d15;clip-path:polygon(48% 0,52% 0,100% 100%,0 100%)"></i>
      <i class="abs" style="left:${OEIL - 0.75}px;top:132px;width:1.5px;height:184px;background:#d92d15"></i>
      ${GOODS.map(([id, w, h, foot, k, , score, , non]) => `<div class="art" style="width:${w * k * U}px;margin-bottom:${-foot * k * U}px"><img src="/img/isitvibed/${id}.webp"><span class="prix${non ? ' non' : ''}" style="right:-4px;top:-20px">${score}</span></div>`).join('')}
      <div class="abs" style="left:0;right:0;top:325px;height:35px;background:url(/img/isitvibed/glissiere.webp) 0 0/152px 35px repeat-x"></div>
    </article>`,
  play(root) {
    const arts = $$('.art', root)
    const [nom, score, verdict] = [$('.dalle small', root), $('.dalle b', root), $('.dalle strong', root)]
    const [dalle, feu, tapis] = [$('.dalle', root), $('.feu', root), $('.tapis', root)]
    return (t) => {
      const i = Math.floor(t / PAS + 1e-6) % N
      const u = t - Math.floor(t / PAS + 1e-6) * PAS
      // Le tapis finit son pas, puis l'article i est sous le scanner.
      const p = seg(u, 0, 0.5, E.inOut)
      const avance = i - 1 + p
      tapis.style.transform = `translateX(${-((avance * P + 100 * 86.4) % 86.4)}px)`
      arts.forEach((art, k) => {
        const [, w, , , g, , , , non] = GOODS[k]
        // rang de l'article par rapport au scanner, de -5 (déjà loin à gauche) à +1,5 (en attente à droite)
        const rang = ((k - avance + 5.2 + N * 2) % N) - 5.2
        const lu = rang < -0.001 ? 1 : k === i ? seg(u, 0.56, 0.72, E.back) : 0
        const choc = k === i ? seg(u, 0.56, 0.64, E.out) * (1 - seg(u, 0.64, 0.86, E.out)) : 0
        const tremble = non && k === i && u > 0.72 ? 1.3 * Math.sin(u * 60) * (1 - seg(u, 1.05, 1.25)) : 0
        art.style.transform = `translateX(${OEIL + rang * P - (w * g * U) / 2}px)`
        art.firstChild.style.transform = `rotate(${tremble}deg) scale(${1 + 0.02 * choc}, ${1 - 0.04 * choc})`
        put(art.lastChild, { o: clamp(lu * 4), s: lu < 1 ? 2.2 - 1.2 * lu : 1, r: ((k * 37) % 22) - 11 })
      })
      // L'écran garde le dernier verdict tant que le suivant n'est pas lu.
      const vu = u > 0.52 ? i : (i + N - 1) % N
      const [, , , , , name, value, words, non] = GOODS[vu]
      const from = GOODS[(vu + N - 1) % N][6]
      const c = u > 0.52 ? seg(u, 0.52, 0.76, E.out) : 1
      nom.textContent = name
      score.textContent = `${Math.round(from + (value - from) * c)}%`
      verdict.textContent = words
      dalle.style.background = non ? '#d92d15' : 'transparent'
      score.style.color = non ? '#fff' : '#c8f751'
      const f = seg(u, 0.5, 0.54, E.lin) * (1 - seg(u, 0.58, 0.82, E.in))
      feu.style.transform = `scaleX(${f})`
      feu.style.opacity = 0.85
    }
  },
}
