// pilotecode.com : le terminal caché du portfolio. Les commandes et leurs réponses sont les vraies, traduites.
import { $, $$, E, blinks, carte, caretOn, dither, poseHead, put, seg, step, tons, typed, voxelHead, wave } from '/kit.js'

const T = 9
const INFOS = [
  ['Role', 'freelance dev, video editor'],
  ['Place', 'Strasbourg'],
  ['Code', 'since 2019'],
  ['Claude', 'live on /stats'],
]

export default {
  w: 410,
  h: 330,
  seconds: T,
  html: () => {
    return (
      `<style>
      .pc .term { position: absolute; left: 124px; top: 14px; width: 270px; height: 186px; padding: 0 13px; font-size: 10.8px; line-height: 17px }
      .pc .barre { height: 27px; display: flex; align-items: center; gap: 5px; margin: 0 -13px 9px; padding: 0 12px; border-bottom: 1px solid rgb(226 234 248 / .08); font-size: 9.5px; color: var(--encre-2) }
      .pc .barre i { width: 7px; height: 7px; border-radius: 50%; background: #2a303b }
      .pc .term p { white-space: pre; height: 17px }
      .pc .touches { position: absolute; left: 20px; top: 172px; display: flex; gap: 4px }
      .pc .touches span { width: 15px; height: 19px; border-radius: 5px; background: #12161d; border: 1px solid rgb(226 234 248 / .14); display: grid; place-items: center; font: 600 9px/1 "Geist Mono"; color: var(--encre-2) }
    </style>
    <div class="pc fill">` +
      carte({
        logo: '<svg viewBox="0 0 8 8" shape-rendering="crispEdges"><rect width="8" height="8" fill="#b6b6b6"/><rect width="8" height="1" fill="#c8c8c8" opacity=".55"/><rect x="1" y="4" width="1" height="2" fill="#050505"/><rect x="6" y="4" width="1" height="2" fill="#050505"/><rect x="3" y="6" width="2" height="1" fill="#050505"/></svg>',
        nom: 'pilotecode.com',
        meta: 'Portfolio · Next.js 16, GSAP',
        pitch: 'My portfolio: live stats, a hidden terminal and eight achievements to find. Press T once you are there.',
        scene: `<canvas class="fill pix" style="width:410px;height:214px"></canvas>
          <div class="abs t3" style="left:27px;top:67px">${voxelHead(74)}</div>
          <div class="touches">${[1, 2, 3, 4, 5].map((n) => `<span>${n}</span>`).join('')}</div>
          <div class="panneau term mono"><div class="barre"><i></i><i></i><i></i><span style="margin-left:6px">pilote@pilotecode.com</span></div>
            <p><span style="color:var(--bleu)">$ </span><span class="c1"></span></p>
            ${INFOS.map(([a, b]) => `<p class="n"><span style="color:var(--bleu-clair)">${a.padEnd(8)}</span>${b}</p>`).join('')}
            <p class="l2"><span style="color:var(--bleu)">$ </span><span class="c2"></span></p>
            <p class="r" style="color:#ff6b6b">███████ ████ █ ████ ███</p>
            <p class="r" style="color:#ff6b6b">Redacted. Coming soon.</p></div>`,
      }) +
      '</div>'
    )
  },
  play(root) {
    const canvas = $('canvas', root)
    const ramp = tons('#3b7cff', '#07080b', 5, 0.46)
    const infos = $$('.n', root)
    const rouge = $$('.r', root)
    const touches = $$('.touches span', root)
    return (t) => {
      const s = step(t, T, 12)
      dither(canvas, { ramp, blobs: [{ x: 70 + 8 * wave(s, T, 1), y: 96, r: 165, k: 1 }, { x: 410, y: 214, rx: 150, ry: 90, k: 0.4 + 0.1 * wave(s, T, 1, 1) }] })
      const debut = t < 1.7
      const efface = seg(t, 1.3, 1.5, E.lin)
      const neo = debut ? 1 : seg(t, 1.9, 2.6, E.lin)
      $('.c1', root).innerHTML = (debut && efface >= 1 ? '' : typed('neofetch', neo)) + (!debut && neo < 1 && t < 2.8 ? '<i class="caret" style="width:6px;background:#3b7cff"></i>' : '')
      $('.c1', root).parentNode.style.opacity = debut ? 1 - efface : 1
      infos.forEach((l, i) => {
        const a = 2.85 + i * 0.13
        const on = debut ? 1 - efface : seg(t, a, a + 0.12, E.out)
        put(l, { o: on, x: debut ? 0 : -5 * (1 - on) })
      })
      const cat = debut ? 1 : seg(t, 4.6, 5.7, E.lin)
      const l2 = $('.l2', root)
      l2.style.opacity = debut ? 1 - efface : t > 3.7 ? 1 : 0
      $('.c2', root).innerHTML = typed('cat secret.txt', cat) + (!debut && t > 3.7 && cat < 1 && (cat > 0 || caretOn(t)) ? '<i class="caret" style="width:6px;background:#3b7cff"></i>' : '')
      rouge.forEach((l, i) => {
        const a = 6 + i * 0.25
        l.style.opacity = debut ? 1 - efface : t >= a ? 1 : 0
      })
      // la tête tourne quand neofetch s'affiche, et sursaute quand on demande le secret
      const non = Math.sin((t - 6) * 17) * Math.exp(-Math.max(0, t - 6) * 2.6) * (t > 6 ? 1 : 0)
      poseHead(root, { rx: -13 + 4 * wave(t, T, 2), ry: -24 + 10 * wave(t, T, 1) + 360 * seg(t, 2.7, 3.9) + 16 * non, blink: blinks(t, [0.7, 4.5, 7.6, 7.85]) })
      $('.t3', root).style.transform = `translateY(${-4 * wave(t, T, 3)}px)`
      const n = Math.floor((t / T) * 10) % 5
      touches.forEach((el, i) => {
        el.style.background = i === n ? '#2563eb' : '#12161d'
        el.style.color = i === n ? '#fff' : '#8b94a5'
      })
    }
  },
}
