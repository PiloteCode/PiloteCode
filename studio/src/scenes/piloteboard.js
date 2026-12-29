// PiloteBoard : le chrono tourne, le montant suit, puis la facture se fige. Mêmes données de démo que sur le portfolio.
import { $, E, carte, clamp, dither, lerp, pulse, put, seg, tons } from '/kit.js'

const T = 8.5
const BLEU = '#6d86ff'
const hms = (s) => `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export default {
  w: 410,
  h: 330,
  seconds: T,
  html: async ({ icon, img }) =>
    `<style>
      .pb .chrono { position: absolute; left: 16px; top: 46px; width: 222px; height: 88px; padding: 11px 14px }
      .pb .btn { position: absolute; right: 13px; top: 38px; width: 34px; height: 34px; border-radius: 11px; display: grid; place-items: center }
      .pb .btn svg { width: 15px; height: 15px; fill: currentColor }
      .pb .liste { position: absolute; left: 16px; top: 142px; width: 222px; height: 58px; overflow: hidden }
      .pb .li { position: absolute; left: 0; right: 0; height: 28.5px; display: flex; align-items: center; gap: 8px; padding: 0 13px; font-size: 11px }
      .pb .li b { margin-left: auto; font-weight: 500 }
      .pb .fact { position: absolute; left: 250px; top: 24px; width: 144px; height: 240px; border-radius: 12px 12px 0 0; background: #eef2f8; color: #0b0e14; padding: 14px 13px }
      .pb .fact i { display: block; height: 4px; border-radius: 3px; background: #c9d0dc; margin-top: 6px }
      .pb .sceau { position: absolute; left: 13px; right: 13px; top: 139px; height: 28px; border-radius: 8px; background: #2b3ec9; color: #fff; display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 11px; font-weight: 600 }
      .pb .sceau svg { width: 12px; height: 12px }
    </style>
    <div class="pb fill">` +
    carte({
      logo: img('piloteboard.svg'),
      nom: 'PiloteBoard',
      meta: 'Tool · Tauri, Rust, SQLite',
      statut: 'In-house',
      point: 'var(--ciel)',
      acc: BLEU,
      pitch: 'Time tracking and invoicing for a one-person business. Light Windows app, and the data never leaves the PC.',
      scene: `<canvas class="fill pix" style="width:410px;height:214px"></canvas>
        <div class="panneau chrono"><p style="font-size:12px;font-weight:600;letter-spacing:-.01em;line-height:1.2">Pricing page <span style="color:var(--encre-2);font-weight:400">· Showcase site</span></p>
          <p class="mono tnum h" style="font-size:29px;font-weight:600;letter-spacing:-.05em;line-height:1;margin-top:9px"></p><p class="mono tnum m" style="font-size:12px;color:${BLEU};line-height:1;margin-top:6px"></p>
          <span class="btn"><span class="stop">${await icon('lucide', 'square')}</span></span></div>
        <div class="panneau liste"><div class="li l0"><i class="point" style="background:${BLEU}"></i>Pricing page<b class="mono">€62.28</b></div><div class="li l1"><i class="point"></i>Follow-up call<b class="mono">€83.33</b></div><div class="li l2"><i class="point" style="background:${BLEU}"></i>Home page mockup<b class="mono">€71.25</b></div></div>
        <div class="fact"><b style="font-size:15px;letter-spacing:-.04em">Invoice</b><span class="mono" style="float:right;font-size:9.5px;margin-top:5px;color:#5d6676">2026-014</span>
          <i style="width:78px;margin-top:12px"></i><i style="width:56px"></i><i style="width:112px;margin-top:17px"></i><i style="width:96px"></i>
          <p style="display:flex;justify-content:space-between;align-items:baseline;margin-top:17px;font-size:11px;font-weight:600">Total<span class="mono tnum" style="font-size:15px;letter-spacing:-.04em">€216.86</span></p>
          <div class="sceau">${await icon('lucide', 'lock')}Frozen</div></div>`,
    }) +
    '</div>',
  play(root) {
    dither($('canvas', root), { ramp: tons('#4f6df5', '#07080b', 4, 0.42), blobs: [{ x: 330, y: 90, r: 200, k: 0.9 }, { x: 40, y: 220, rx: 150, ry: 80, k: 0.5 }] })
    const FIN = 4982 // 1:23:02
    const btn = $('.btn', root)
    const lignes = [0, 1, 2].map((i) => $(`.l${i}`, root))
    return (t) => {
      const debut = t < 2
      const recul = seg(t, 1.5, 1.95)
      // le chrono défile plus vite que la vraie vie, et s'arrête pile
      const s = debut ? FIN : lerp(FIN - 44, FIN, clamp((t - 2) / 2.75))
      $('.h', root).textContent = hms(s)
      $('.m', root).textContent = `€${((s / 3600) * 45).toFixed(2)}`
      const tourne = !debut && t < 4.95
      const clic = pulse(t, 4.86, 4.93, 4.98, 5.12, E.lin, E.lin)
      btn.style.background = tourne ? '#e5484d' : '#1c212b'
      btn.style.color = tourne ? '#fff' : '#7f8999'
      btn.style.transform = `scale(${1 - 0.14 * clic})`
      const entre = debut ? 1 - recul : seg(t, 5.1, 5.55)
      lignes.forEach((l, i) => {
        l.style.top = `${(i - 1 + entre) * 28.5}px`
        l.style.opacity = i === 0 ? entre : 1
      })
      lignes[0].style.background = `rgb(109 134 255 / ${0.22 * (debut ? 0 : seg(t, 5.1, 5.4) * (1 - seg(t, 6.4, 7)))})`
      const f = debut ? 1 - seg(t, 1.45, 1.95, E.in) : seg(t, 5.7, 6.3, E.back)
      put($('.fact', root), { y: 205 * (1 - f), r: 3.5 - 1.5 * f })
      const sc = debut ? 1 : seg(t, 6.75, 7.0, E.back)
      put($('.sceau', root), { o: clamp(sc * 1.4), s: debut ? 1 : 1.35 - 0.35 * sc })
    }
  },
}
