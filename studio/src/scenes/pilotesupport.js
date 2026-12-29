// PiloteSupport : un visiteur écrit, l'IA du site répond avec sa base de connaissances, puis un humain prend le relais.
import { $, $$, E, carte, dither, put, seg, step, tons, wave } from '/kit.js'

const T = 8.5
const OR = '#e0ac1c'

export default {
  w: 410,
  h: 330,
  seconds: T,
  html: async ({ icon, img }) =>
    `<style>
      .ps .wid { position: absolute; left: 176px; top: 12px; width: 218px; height: 202px; border-radius: 15px 15px 0 0; background: #0f1116; border: 1px solid rgb(226 234 248 / .12); border-bottom: 0; overflow: hidden }
      .ps .haut { height: 33px; background: ${OR}; color: #171102; display: flex; align-items: center; gap: 8px; padding: 0 12px; font-size: 12.5px; font-weight: 700; letter-spacing: -.02em }
      .ps .haut svg { width: 15px; height: 15px }
      .ps .fil { position: absolute; left: 0; right: 0; top: 33px; bottom: 0; overflow: hidden }
      .ps .fil > div { position: absolute; font-size: 11.5px; line-height: 1.36; padding: 7px 10px; border-radius: 12px }
      .ps .moi { right: 10px; background: ${OR}; color: #171102; font-weight: 500; border-bottom-right-radius: 4px !important }
      .ps .eux { left: 10px; background: #20242d; border-bottom-left-radius: 4px !important }
      .ps .tag { display: inline-block; font-family: "Geist Mono"; font-size: 8.5px; font-weight: 600; letter-spacing: .08em; color: ${OR}; line-height: 1; margin-bottom: 4px }
      .ps .pts i { display: inline-block; width: 5px; height: 5px; border-radius: 50%; background: #9aa3b2; margin-right: 3px }
      .ps .vis { position: absolute; left: 16px; width: 146px; height: 31px; border-radius: 9px; background: #0c0e12; border: 1px solid rgb(226 234 248 / .1); display: flex; align-items: center; gap: 8px; padding: 0 10px; font-size: 11px }
    </style>
    <div class="ps fill">` +
    carte({
      logo: img('pilotesupport.svg'),
      nom: 'PiloteSupport',
      meta: 'Product · self-hosted live chat',
      acc: OR,
      pitch: 'Live chat for all my sites: visitors in real time, an AI that knows each site, and me when a human is needed.',
      scene: `<canvas class="fill pix" style="width:410px;height:214px"></canvas>
        <span class="meta abs" style="left:17px;top:52px;font-size:8.5px"><span class="nb"></span> visitors right now</span>
        ${['/pricing', '/download', '/docs/install', '/blog'].map((p, i) => `<div class="vis mono" style="top:${70 + i * 35}px"><i class="point"></i>${p}</div>`).join('')}
        <div class="wid"><div class="haut">${await icon('lucide', 'message-circle')}Support<span style="margin-left:auto;font-size:10px;font-weight:600;opacity:.75">online</span></div>
          <div class="fil">
            <div class="moi m1">How do I move to a new PC?</div>
            <div class="eux pts"><i></i><i></i><i style="margin:0"></i></div>
            <div class="eux m2" style="width:176px"><span class="tag">AI</span><br>Sign in there: your plan follows your account.</div>
            <div class="m3" style="left:0;right:0;text-align:center;font-size:10px;color:var(--encre-2);padding:0">Pilote joined the chat</div>
            <div class="eux m4">All good now?</div>
            <div class="moi m5">Perfect, thanks</div>
          </div></div>`,
    }) +
    '</div>',
  play(root) {
    const canvas = $('canvas', root)
    const ramp = tons(OR, '#07080b', 4, 0.32)
    const vis = $$('.vis', root)
    const m = Object.fromEntries(['m1', 'm2', 'm3', 'm4', 'm5'].map((k) => [k, $(`.${k}`, root)]))
    const pts = $('.pts', root)
    // hauteur de chaque message quand il arrive, puis le fil remonte
    const TOPS = { m1: 9, m2: 46, m3: 115, m4: 134, m5: 134 }
    return (t) => {
      const s = step(t, T, 10)
      dither(canvas, { ramp, blobs: [{ x: 300 + 12 * wave(s, T, 1), y: 40, r: 210, k: 0.85 }, { x: 30, y: 214, rx: 150, ry: 80, k: 0.5 }] })
      // image fixe : la conversation réglée ; elle s'efface, et une autre commence
      const debut = t < 1.9
      const fin = seg(t, 1.35, 1.75)
      const arrive = { m1: 2.1, m2: 3.9, m3: 5.3, m4: 5.8, m5: 6.8 }
      const monte = debut ? 1 : seg(t, 6.62, 6.95)
      for (const [k, el] of Object.entries(m)) {
        const on = debut ? 1 - fin : seg(t, arrive[k], arrive[k] + 0.26, E.back)
        el.style.top = `${TOPS[k]}px`
        const dy = (k === 'm5' ? 0 : -36 * monte) + (debut ? 0 : 10 * (1 - on))
        put(el, { o: Math.min(1, Math.max(0, on)), y: dy, s: debut ? 1 : 0.94 + 0.06 * on })
        el.style.transformOrigin = el.classList.contains('moi') ? '100% 100%' : '0 100%'
      }
      const tape = seg(t, 2.6, 2.75, E.lin) * (1 - seg(t, 3.8, 3.9, E.lin))
      pts.style.top = '46px'
      put(pts, { o: debut ? 0 : tape })
      $$('i', pts).forEach((p, i) => (p.style.transform = `translateY(${-2.5 * Math.max(0, Math.sin(t * 11 - i * 0.9))}px)`))
      // un visiteur arrive, un autre s'en va
      const plus = seg(t, 2.9, 3.2, E.back) * (1 - seg(t, 7.6, 7.9))
      $('.nb', root).textContent = plus > 0.5 ? '4' : '3'
      vis.forEach((el, i) => {
        const chat = i === 1
        put(el, { o: i === 3 ? Math.min(1, plus) : 1, x: i === 3 ? -14 * (1 - plus) : 0 })
        el.style.borderColor = chat ? 'rgb(224 172 28 / .7)' : 'rgb(226 234 248 / .1)'
      })
    }
  },
}
