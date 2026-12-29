// Pilote Shopping : une commande passe toute seule dans le CMS maison, puis le rideau tombe. Fermé, code public.
import { $, $$, E, carte, clamp, dither, lerp, put, seg, tons, typed } from '/kit.js'

const T = 8
const CODE = [
  ['<?php', '#8b94a5'],
  ['$order = $cart->checkout();', '#eef2f8'],
  ['$order->pay();', '#eef2f8'],
  ['$order->deliver();', '#eef2f8'],
]
const ETAPES = [['shopping-cart', 'Cart'], ['credit-card', 'Payment'], ['package-check', 'Delivery']]
const QUAND = [2.9, 3.8, 4.7]

export default {
  w: 410,
  h: 330,
  seconds: T,
  html: async ({ icon, img }) =>
    `<style>
      .sh .code { position: absolute; left: 16px; top: 46px; width: 212px; height: 100px; padding: 12px 13px; font-size: 11px; line-height: 19px }
      .sh .code p { white-space: pre; height: 19px }
      .sh .et { position: absolute; left: 244px; width: 150px; height: 38px; border-radius: 11px; background: #0d1015; border: 1px solid rgb(226 234 248 / .1); display: flex; align-items: center; gap: 10px; padding: 0 12px; font-size: 12px; font-weight: 500 }
      .sh .et svg { width: 15px; height: 15px }
      .sh .et .v { margin-left: auto; color: var(--vert) }
      .sh .fil { position: absolute; left: 258px; top: 40px; width: 2px; height: 106px; background: #232833 }
      .sh .pan { position: absolute; left: 92px; top: 73px; width: 226px; height: 62px; border-radius: 13px; background: #e9edf5; color: #0b0e14; display: grid; place-items: center; z-index: 8 }
      .sh .annees { position: absolute; left: 16px; right: 16px; top: 172px; height: 20px }
      .sh .annees i { position: absolute; left: 0; right: 0; top: 4px; height: 3px; border-radius: 3px; background: #1c212b }
      .sh .annees b { position: absolute; left: 0; top: 4px; height: 3px; border-radius: 3px; background: linear-gradient(90deg, #e9688a, #f2875d 34%, #f2c84b 66%, #45a7cf) }
      .sh .annees span { position: absolute; top: 13px; transform: translateX(-50%); font: 500 9px/1 "Geist Mono"; color: var(--encre-2) }
    </style>
    <div class="sh fill">` +
    carte({
      logo: `<span class="fill" style="background:#121620;padding:5px">${img('pilote-shopping.webp')}</span>`,
      nom: 'Pilote Shopping',
      meta: 'Archive · 2022 → 2025 · PHP',
      statut: 'Closed',
      point: '#8b94a5',
      acc: '#94a3b8',
      pitch: 'My first online shop, on a CMS I wrote by hand in PHP. It is closed, and its code is public.',
      scene: `<canvas class="fill pix" style="width:410px;height:214px"></canvas>
        <div class="contenu fill"><div class="panneau code mono">${CODE.map(([c, k]) => `<p style="color:${k}"></p>`).join('')}</div>
        ${(await Promise.all(ETAPES.map(async ([ic, n], i) => `<div class="et" style="top:${18 + i * 45}px">${await icon('lucide', ic)}${n}<span class="v">${await icon('lucide', 'check')}</span></div>`))).join('')}</div>
        <div class="annees"><i></i><b></b>${[2022, 2023, 2024, 2025].map((a, i) => `<span style="left:${4 + i * 30.7}%">${a}</span>`).join('')}</div>
        <div class="pan"><b class="titre" style="font-size:33px;letter-spacing:-.05em">Closed<span style="color:#e9688a">.</span></b></div>`,
    }) +
    '</div>',
  play(root) {
    dither($('canvas', root), { ramp: tons('#8f9bb0', '#07080b', 4, 0.26), blobs: [{ x: 380, y: 20, r: 180, k: 0.8 }, { x: 60, y: 214, rx: 190, ry: 90, k: 0.6 }] })
    const code = $$('.code p', root)
    const et = $$('.et', root)
    const pan = $('.pan', root)
    return (t) => {
      const debut = t < 1.9
      const leve = seg(t, 1.3, 1.75, E.in)
      // le panneau « Closed » se lève, la boutique tourne une dernière fois, il retombe
      const chute = seg(t, 6.0, 6.35, E.in)
      const reb = t > 6.35 ? Math.sin((t - 6.35) * 15) * Math.exp(-(t - 6.35) * 5) * 5 : 0
      const y = debut ? lerp(0, -170, leve) : lerp(-170, 0, chute) - Math.abs(reb)
      put(pan, { y, r: debut ? -5 : lerp(4, -5, chute) + reb * 0.25 })
      $('.contenu', root).style.opacity = debut ? lerp(0.32, 1, leve) : lerp(1, 0.32, seg(t, 6.2, 6.6))
      const tape = [2.0, 2.35, 3.25, 4.15]
      code.forEach((p, i) => (p.textContent = debut ? (t < 1.75 ? CODE[i][0] : '') : typed(CODE[i][0], seg(t, tape[i], tape[i] + 0.42, E.lin))))
      et.forEach((e, i) => {
        const on = debut ? (t < 1.75 ? 1 : 0) : seg(t, QUAND[i], QUAND[i] + 0.2, E.out)
        const pop = debut ? 0 : Math.sin(Math.PI * seg(t, QUAND[i], QUAND[i] + 0.34, E.lin))
        const v = $('.v', e)
        put(v, { o: on, s: 0.6 + 0.4 * on + 0.3 * pop })
        e.style.borderColor = on > 0.5 ? 'rgb(74 222 128 / .4)' : 'rgb(226 234 248 / .1)'
        e.style.color = on > 0.5 ? '#eef2f8' : '#8b94a5'
      })
      $('.annees b', root).style.width = `${100 * (debut ? 1 - leve : clamp((t - 2) / 4.1))}%`
    }
  },
}
