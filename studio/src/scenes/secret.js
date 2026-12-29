// Le projet secret, tel qu'il est montré sur le portfolio : tout est caviardé. Les signes sont tirés au hasard, il n'y a rien à lire.
import { $, $$, CURSEUR, E, carte, dither, lerp, pulse, put, rng, seg, step, tons, wave } from '/kit.js'

const T = 7.5
const LARG = [212, 166, 189, 106]
const SIGNES = '01<>/{}#$_%&*+=?'

export default {
  w: 410,
  h: 330,
  seconds: T,
  html: async ({ icon }) => {
    const cadenas = await icon('lucide', 'lock')
    return (
      `<style>
      .se .ligne { position: absolute; left: 20px; height: 17px; border-radius: 4px; background: #dfe5ef; overflow: hidden }
      .se .ligne span { position: absolute; left: 0; top: 0; font: 600 13px/17px "Geist Mono"; color: var(--bleu-clair); white-space: pre; background: #10141c; height: 17px; overflow: hidden }
      .se .coffre { position: absolute; left: 280px; top: 50px; width: 92px; height: 92px; border-radius: 25px; background: #10141c; border: 1px solid rgb(226 234 248 / .16); display: grid; place-items: center; color: var(--bleu-clair) }
      .se .coffre svg { width: 38px; height: 38px }
      .se .refus { position: absolute; left: 20px; top: 172px; font-size: 12px; font-weight: 500; white-space: nowrap; display: flex; align-items: center; gap: 8px }
      .se .refus i { width: 7px; height: 7px; border-radius: 50% }
    </style>
    <div class="se fill">` +
      carte({
        logo: `<span class="fill" style="background:#12161f;display:grid;place-items:center"><span style="width:18px;height:18px;color:var(--bleu-clair)">${cadenas}</span></span>`,
        nom: 'Secret project',
        meta: 'Linked to Fuze III',
        statut: 'Soon',
        point: 'var(--bleu-clair)',
        acc: '#8fb4ff',
        pitch: "I can't say anything more. For now.",
        scene: `<canvas class="fill pix" style="width:410px;height:214px"></canvas>
          ${LARG.map((w, i) => `<div class="ligne" style="top:${54 + i * 28}px;width:${w}px"><span></span></div>`).join('')}
          <div class="coffre">${cadenas}</div>
          <p class="refus mono"><i></i><span></span></p>
          <div class="scan" style="z-index:6"></div>${CURSEUR}`,
      }) +
      '</div>'
    )
  },
  play(root) {
    const canvas = $('canvas', root)
    const [bleu, rouge] = [tons('#8fb4ff', '#07080b', 4, 0.36), tons('#ff6b6b', '#07080b', 4, 0.4)]
    const lignes = $$('.ligne', root)
    const coffre = $('.coffre', root)
    const cur = $('.curseur', root)
    return (t) => {
      // quelqu'un frappe à la porte : accès refusé
      const non = t > 4.0 && t < 6.6
      const s = step(t, T, 12)
      dither(canvas, { ramp: non ? rouge : bleu, blobs: [{ x: 326 + 10 * wave(s, T, 1), y: 90, r: 185, k: 0.95 }, { x: 20, y: 214, rx: 170, ry: 90, k: 0.35 }] })
      // une fenêtre de déchiffrage balaie les lignes : que du bruit
      const alea = rng(1 + Math.floor(t * 10))
      lignes.forEach((l, i) => {
        const w = LARG[i]
        const p = seg(t, 1.0 + i * 0.28, 3.0 + i * 0.28, E.lin)
        const x = lerp(-90, w + 6, p)
        const b = l.firstElementChild
        const vu = p > 0 && p < 1
        b.style.display = vu ? 'block' : 'none'
        if (vu) {
          b.style.transform = `translateX(${Math.round(x / 7.8) * 7.8}px)`
          b.textContent = Array.from({ length: 11 }, () => SIGNES[Math.floor(alea() * SIGNES.length)]).join('')
        }
        l.style.background = non ? '#ff8f8f' : '#dfe5ef'
      })
      const m = seg(t, 2.9, 3.7)
      const clic = pulse(t, 3.86, 3.94, 4.0, 4.14, E.lin, E.lin)
      put(cur, { o: seg(t, 2.8, 3) * (1 - seg(t, 5, 5.3)), x: lerp(392, 332, m), y: lerp(196, 104, m), s: 1 - 0.14 * clic })
      const choc = t > 4 ? Math.sin((t - 4) * 46) * Math.exp(-(t - 4) * 5.5) * 8 : 0
      put(coffre, { x: choc, s: 1 - 0.05 * clic })
      coffre.style.color = non ? '#ff6b6b' : '#8fb4ff'
      coffre.style.borderColor = non ? 'rgb(255 107 107 / .5)' : 'rgb(226 234 248 / .16)'
      const r = $('.refus', root)
      r.lastElementChild.textContent = non ? 'Access denied.' : '$ cat secret.txt'
      r.style.color = non ? '#ff6b6b' : '#8b94a5'
      r.firstElementChild.style.background = non ? '#ff6b6b' : '#8fb4ff'
      r.firstElementChild.style.opacity = Math.floor(t * 2) % 2 && !non ? 0.25 : 1

    }
  },
}
