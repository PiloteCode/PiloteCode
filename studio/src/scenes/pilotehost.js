// PiloteHost : un « git push », et tout le reste suit. Les huit services du panel s'allument l'un après l'autre.
import { $, $$, E, carte, caretOn, dither, put, seg, step, tons, typed, wave } from '/kit.js'

const T = 7.5
const SERVICES = ['globe', 'route', 'mail', 'database', 'box', 'gamepad-2', 'server', 'archive']
const LIGNES = [
  ['→', 'build', 'node 22'],
  ['→', 'image', 'ready'],
  ['→', 'https', 'certified'],
  ['✓', 'live', 'my-app'],
]
const BARRES = 45

export default {
  w: 410,
  h: 330,
  seconds: T,
  html: async ({ icon, img }) =>
    `<style>
      .ph .term { position: absolute; left: 16px; top: 47px; width: 186px; height: 116px; padding: 12px 13px; font-size: 11.5px; line-height: 19px }
      .ph .term p { white-space: pre; height: 19px }
      .ph .srv { position: absolute; width: 38px; height: 38px; border-radius: 11px; background: #0f1319; border: 1px solid rgb(226 234 248 / .1); display: grid; place-items: center }
      .ph .srv svg { width: 17px; height: 17px; position: relative }
      .ph .srv i { position: absolute; inset: -1px; border-radius: 11px; background: #7cc4ff }
      .ph .bar { position: absolute; top: 178px; width: 5px; height: 18px; border-radius: 2px; background: #232833 }
      .ph .bar i { position: absolute; inset: 0; border-radius: 2px; background: #3fcf74 }
    </style>
    <div class="ph fill">` +
    carte({
      logo: img('pilotehost.svg'),
      nom: 'PiloteHost',
      meta: 'Product · Next.js, Go, Docker',
      acc: '#7cc4ff',
      pitch: 'My own hosting panel, built to replace Plesk: sites, DNS, mail, databases, containers, game servers and VMs.',
      scene: `<canvas class="fill pix" style="width:410px;height:214px"></canvas>
        <div class="panneau term mono"><p><span style="color:var(--encre-3)">$ </span><span class="cmd"></span><i class="caret" style="background:var(--ciel);width:6px"></i></p>${LIGNES.map(([a, b, c]) => `<p class="l"><span style="color:${a === '✓' ? 'var(--vert)' : 'var(--encre-3)'}">${a} </span><span style="color:${a === '✓' ? 'var(--vert)' : 'var(--encre)'}">${b.padEnd(7)}</span><span style="color:var(--encre-2)">${c}</span></p>`).join('')}</div>
        ${(await Promise.all(SERVICES.map(async (s, i) => `<div class="srv" style="left:${216 + (i % 4) * 45}px;top:${66 + Math.floor(i / 4) * 45}px"><i></i>${await icon('lucide', s)}</div>`))).join('')}
        <span class="meta abs" style="left:216px;top:47px;font-size:8.5px">8 services, one panel</span>
        ${Array.from({ length: BARRES }, (_, i) => `<span class="bar" style="left:${16 + i * 8.42}px"><i></i></span>`).join('')}`,
    }) +
    '</div>',
  play(root) {
    const canvas = $('canvas', root)
    const ramp = tons('#3b8fff', '#07080b', 4, 0.4)
    const lignes = $$('.l', root)
    const srv = $$('.srv', root)
    const bars = $$('.bar i', root)
    const cmd = $('.cmd', root)
    const caret = $('.caret', root)
    return (t) => {
      const s = step(t, T, 12)
      dither(canvas, { ramp, blobs: [{ x: 330 + 14 * wave(s, T, 1), y: 70, r: 190, k: 0.9 }, { x: 20, y: 214 + 8 * wave(s, T, 1, 2), rx: 170, ry: 90, k: 0.5 }] })
      // 0 → 1,2 s : tout est en ligne (c'est aussi l'image fixe) ; puis on recommence depuis zéro
      const vide = seg(t, 1.3, 1.7, E.lin)
      const p = t < 1.7 ? 1 : seg(t, 1.9, 2.6, E.lin)
      cmd.textContent = t < 1.6 ? 'git push' : typed('git push', p)
      caret.style.opacity = t > 1.8 && t < 2.8 ? 1 : caretOn(t) ? 1 : 0
      lignes.forEach((l, i) => {
        const a = 2.95 + i * 0.55
        const on = t < 1.7 ? 1 - vide : seg(t, a, a + 0.16, E.out)
        put(l, { o: on, x: t < 1.7 ? 0 : -6 * (1 - on) })
      })
      srv.forEach((el, i) => {
        // l'ordre suit le déploiement : conteneur, site, DNS, puis le reste
        const rang = [1, 2, 4, 5, 0, 6, 3, 7][i]
        const a = 3.0 + rang * 0.24
        const on = t < 1.7 ? 1 - seg(t, 1.25 + rang * 0.03, 1.5 + rang * 0.03) : seg(t, a, a + 0.22, E.out)
        const pop = t < 1.7 ? 0 : Math.sin(Math.PI * seg(t, a, a + 0.36, E.lin))
        el.firstElementChild.style.opacity = 0.92 * on
        el.style.color = on > 0.5 ? '#07101a' : '#8b94a5'
        el.style.transform = `scale(${1 + 0.13 * pop})`
      })
      bars.forEach((b, i) => {
        const q = i / BARRES
        const on = t < 1.7 ? 1 - seg(t, 1.2 + q * 0.35, 1.35 + q * 0.35) : seg(t, 4.2 + q * 1.5, 4.32 + q * 1.5)
        b.style.transform = `scaleY(${on})`
        b.style.transformOrigin = '50% 100%'
      })
    }
  },
}
