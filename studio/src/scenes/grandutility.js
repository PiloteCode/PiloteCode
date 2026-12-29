// GrandUtility : l'extension lit la plainte, range les identifiants, et la réponse type s'écrit toute seule. Données inventées.
import { $, $$, CURSEUR, E, carte, dither, lerp, pulse, put, seg, tons, typed } from '/kit.js'

const T = 8.5
const JAUNE = '#f4be3a'
const REPONSE = 'Hello #9281, thanks for the report. We asked #4823 for the footage of 18/05, 23:02.'
const VARS = [
  ['suspect', '#4823', '#ff6b6b'],
  ['reporter', '#9281', '#4ade80'],
  ['date', '18/05', '#eef2f8'],
  ['time', '23:02', '#eef2f8'],
]

export default {
  w: 410,
  h: 330,
  seconds: T,
  html: async ({ img }) =>
    `<style>
      .gu .post { position: absolute; left: 16px; top: 46px; width: 218px; height: 77px; padding: 10px 12px; font-size: 11.5px; line-height: 1.62; color: #aab2c0 }
      .gu .id { position: relative; font-family: "Geist Mono"; font-size: 11px; font-weight: 600; padding: 1px 4px; border-radius: 5px; color: #eef2f8 }
      .gu .rep { position: absolute; left: 16px; top: 131px; width: 218px; height: 69px; padding: 9px 12px; font-size: 11px; line-height: 1.5; background: #101319 }
      .gu .cote { position: absolute; left: 243px; top: 14px; width: 151px; height: 186px; padding: 9px 11px 0; background: #0b0d12 }
      .gu .var { display: flex; justify-content: space-between; align-items: center; height: 19px; font-family: "Geist Mono"; font-size: 10px; color: var(--encre-2); padding: 0 7px; border-radius: 6px; background: #14171e; margin-top: 3px }
      .gu .tpl { height: 23px; display: flex; align-items: center; border-radius: 7px; padding: 0 8px; font-size: 11px; font-weight: 500; margin-top: 4px; background: #14171e; color: #c5ccd8 }
      .gu .balai { position: absolute; left: 16px; width: 218px; height: 2px; background: ${JAUNE}; border-radius: 2px }
    </style>
    <div class="gu fill">` +
    carte({
      logo: img('grandutility.svg'),
      nom: 'GrandUtility',
      meta: 'Tool · extension + Windows app',
      acc: JAUNE,
      pitch: 'Hours saved for the moderators of a GTA RP server: it reads the complaint and fills in the reply.',
      scene: `<canvas class="fill pix" style="width:410px;height:214px"></canvas>
        <div class="panneau post"><span class="id" data-k="1">#9281</span> says player <span class="id" data-k="0">#4823</span> opened fire with no roleplay, on <span class="id" data-k="2">18/05</span> at <span class="id" data-k="3">23:02</span>.</div>
        <div class="panneau rep"><span class="txt"></span><i class="caret" style="width:1.5px;height:12px;background:${JAUNE}"></i></div>
        <div class="panneau cote"><span class="meta" style="font-size:8px">Detected</span>${VARS.map(([k, v, c]) => `<div class="var"><span>${k}</span><b style="font-weight:600;color:${c}">${v}</b></div>`).join('')}
          <span class="meta" style="font-size:8px;display:block;margin-top:8px">Replies</span><div class="tpl t0">Ask for footage</div><div class="tpl">Not enough proof</div></div>
        <span class="balai"></span>${CURSEUR}`,
    }) +
    '</div>',
  play(root) {
    dither($('canvas', root), { ramp: tons(JAUNE, '#07080b', 4, 0.28), blobs: [{ x: 400, y: 200, r: 190, k: 0.8 }, { x: 180, y: 0, rx: 190, ry: 90, k: 0.55 }] })
    const ids = $$('.id', root)
    const vars = $$('.var b', root)
    const balai = $('.balai', root)
    const cur = $('.curseur', root)
    const t0 = $('.t0', root)
    return (t) => {
      const debut = t < 1.9
      const fin = seg(t, 1.4, 1.8)
      // le balayage trouve les identifiants dans l'ordre de lecture
      const b = seg(t, 2.1, 3.3, E.lin)
      balai.style.top = `${48 + 72 * b}px`
      balai.style.opacity = t > 2.1 && t < 3.3 ? 0.9 : 0
      ids.forEach((el) => {
        const k = +el.dataset.k
        const quand = 2.1 + 1.2 * [0.3, 0.12, 0.62, 0.8][k]
        const on = debut ? 1 - fin : seg(t, quand, quand + 0.15, E.out)
        const pop = debut ? 0 : Math.sin(Math.PI * seg(t, quand, quand + 0.35, E.lin))
        const c = [255, 107, 107, 74, 222, 128, 244, 190, 58, 244, 190, 58].slice(k * 3, k * 3 + 3)
        el.style.background = `rgb(${c.join(' ')} / ${0.26 * on + 0.3 * pop})`
        el.style.boxShadow = `inset 0 0 0 1px rgb(${c.join(' ')} / ${0.55 * on})`
        const v = debut ? 1 - fin : seg(t, quand + 0.12, quand + 0.35, E.back)
        put(vars[k], { o: Math.min(1, v), x: -10 * (1 - v) })
      })
      const m = seg(t, 3.6, 4.3)
      const clic = pulse(t, 4.4, 4.46, 4.52, 4.64, E.lin, E.lin)
      put(cur, { o: seg(t, 3.5, 3.65) * (1 - seg(t, 5.4, 5.7)), x: lerp(214, 332, m), y: lerp(206, 152, m), s: 1 - 0.14 * clic })
      const actif = (debut ? 1 - fin : seg(t, 4.42, 4.5, E.lin)) > 0.5
      t0.style.background = actif ? JAUNE : '#14171e'
      t0.style.color = actif ? '#171102' : '#c5ccd8'
      t0.style.transform = `scale(${1 - 0.04 * clic})`
      const p = debut ? 1 : seg(t, 4.7, 7.1, E.lin)
      $('.txt', root).textContent = debut ? (fin < 1 ? REPONSE : '') : typed(REPONSE, p)
      $('.rep .txt', root).style.opacity = debut ? 1 - fin : 1
      $('.rep .caret', root).style.opacity = !debut && p > 0 && p < 1 ? 1 : 0
    }
  },
}
