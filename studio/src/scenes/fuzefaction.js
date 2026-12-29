// FuzeFaction : le bot de la faction de Fuze III, un module après l'autre. L'astronaute est le vrai skin de FuzeIII.
import { $, $$, E, TAU, clamp, dither, lerp, poseSkin, put, rng, seg, skin, step, tons, wave } from '/kit.js'

const T = 9
const K = 7.6
const MODULES = [
  ['user-plus', 'Recruitment'],
  ['calendar-clock', 'Agenda'],
  ['presentation', 'Meetings'],
  ['disc-3', 'DJ'],
  ['bell-ring', 'Reminders'],
  ['audio-lines', 'Jarvis'],
]

export default {
  w: 830,
  h: 340,
  seconds: T,
  cs: 6,
  scale: 1.5,
  lossy: 60,
  html: async ({ icon, img }) => `
    <style>
      .ff .mod { position: absolute; width: 118px; height: 80px; border-radius: 15px; background: #0c1017; border: 1px solid rgb(226 234 248 / .1); padding: 11px 12px; overflow: hidden }
      .ff .mod .fond { position: absolute; inset: 0; background: #1d4fd0; opacity: 0 }
      .ff .mod .in { position: relative }
      .ff .mod .in > svg { width: 17px; height: 17px }
      .ff .mod b { position: absolute; left: 12px; bottom: 10px; font-size: 12.5px; font-weight: 600; letter-spacing: -.015em; line-height: 1 }
      .ff .mod .vie { position: absolute; right: 11px; top: 11px; width: 52px; height: 30px }
      .ff .vie i { position: absolute; display: block; background: #fff; border-radius: 2px }
    </style>
    <article class="case large ff fill">
      <div class="grille" style="mask-image:radial-gradient(circle at 74% 45%,#000,transparent 60%)"></div>
      <canvas class="abs pix" style="left:0;top:0;width:830px;height:340px"></canvas>
      <span class="etiquette statut" style="left:26px;top:24px"><i class="point"></i>Online</span>
      <div class="abs" style="left:28px;width:300px;top:72px">
        <div class="ident"><span class="logo" style="width:52px;height:52px">${img('fuzefaction.webp')}</span><div><div class="titre nom">FuzeFaction</div><div class="meta" style="margin-top:7px">Discord bot · web panel</div></div></div>
        <p class="pitch" style="margin-top:20px">Fuze III's faction on Paladium, and the bot I wrote to run it: 22 modules, driven from Discord or from a web panel.</p>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:20px"><span class="puce">${await icon('simple', 'discorddotjs', '#7b83ff')}discord.js</span><span class="puce">${await icon('simple', 'nextdotjs', '#eef2f8')}Next.js</span><span class="puce">${await icon('simple', 'claude', '#d97757')}Claude</span></div>
      </div>
      ${(await Promise.all(MODULES.map(async ([ic, n], i) => `<div class="mod" data-i="${i}" style="left:${356 + (i % 2) * 128}px;top:${40 + Math.floor(i / 2) * 90}px"><span class="fond"></span><div class="in">${await icon('lucide', ic)}</div><div class="vie"></div><b>${n}</b></div>`))).join('')}
      <div class="abs perso" style="left:719px;top:42px;width:0;height:0;perspective:900px">${skin('/img/fuzeiii.png', K)}</div>
    </article>`,
  play(root) {
    const canvas = $('canvas', root)
    const ramp = tons('#3b7cff', '#0f1217', 5, 0.5)
    const mods = $$('.mod', root)
    const vies = $$('.vie', root)
    const bar = (host, n, css) => Array.from({ length: n }, (_, i) => Object.assign(host.appendChild(document.createElement('i')), { style: css(i) }))
    // une petite vie dans chaque module
    const eq = bar(vies[3], 9, (i) => `right:${i * 6}px;bottom:0;width:3px;height:20px;transform-origin:50% 100%`)
    const cal = bar(vies[1], 12, (i) => `right:${(i % 4) * 9}px;top:${Math.floor(i / 4) * 9}px;width:6px;height:6px`)
    const txt = bar(vies[2], 4, (i) => `right:0;width:${[44, 34, 40, 26][i]}px;top:${i * 7}px;height:3px;transform-origin:0 50%`)
    const voix = bar(vies[5], 7, (i) => `right:${i * 7}px;top:0;width:3px;height:24px;transform-origin:50% 50%`)
    vies[0].innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="position:absolute;right:0;top:0;width:19px"><path d="M4.5 12.5 9.5 17.5 19.5 6.5" stroke-dasharray="24"/></svg>'
    vies[4].innerHTML = '<span class="mono" style="position:absolute;right:0;top:0;font-size:12px;font-weight:600;line-height:1.3">9:00 PM</span>'
    const alea = rng(7)
    const phase = eq.map(() => alea() * TAU)
    return (t) => {
      const s = step(t, T, 14)
      dither(canvas, { ramp, blobs: [{ x: 716 + 12 * wave(s, T, 1), y: 150 + 10 * wave(s, T, 1, 1.4), r: 210, k: 1 }, { x: 420, y: 350, rx: 240, ry: 120, k: 0.4 }] })

      // un module s'allume à la fois, dans l'ordre ; le premier est déjà actif au début de la boucle
      mods.forEach((m, i) => {
        const D = T / mods.length
        const u = (t - i * D + T + 0.4) % T
        const on = seg(u, 0, 0.28, E.out) * (1 - seg(u, D + 0.1, D + 0.55))
        $('.fond', m).style.opacity = on
        m.style.transform = `translateY(${-3 * on}px)`
        m.style.color = on > 0.5 ? '#fff' : '#aeb7c6'
        vies[i].style.opacity = 0.28 + 0.72 * on
        const p = clamp((u - 0.15) / (D - 0.3)) * (u < D + 0.55 ? 1 : 0)
        if (i === 0) $('path', m).style.strokeDashoffset = u < D + 0.55 ? 24 * (1 - seg(u, 0.25, 0.7, E.out)) : 0
        if (i === 1) cal.forEach((c, k) => (c.style.opacity = on > 0.02 && k === 6 ? 1 : 0.35 + 0.3 * (k % 3 === 0)))
        if (i === 2) txt.forEach((l, k) => (l.style.transform = `scaleX(${u < D + 0.55 ? clamp(p * 4.6 - k) : 1})`))
        if (i === 3) eq.forEach((b, k) => (b.style.transform = `scaleY(${on > 0.02 ? 0.35 + 0.6 * Math.abs(Math.sin((t / T) * TAU * 12 + phase[k])) : 0.3 + 0.12 * (k % 3)})`))
        if (i === 4) vies[4].firstChild.style.transform = `rotate(${on > 0.02 ? 5 * Math.sin(u * 26) * (1 - clamp(u / 0.9)) : 0}deg)`
        if (i === 5) voix.forEach((b, k) => (b.style.transform = `scaleY(${on > 0.02 ? 0.2 + 0.75 * Math.abs(Math.sin((t / T) * TAU * 10 + k * 0.9)) * (1 - Math.abs(k - 3) / 5) : 0.16})`))
      })

      // l'astronaute flotte, et salue pendant le premier module (une image sur deux : deux fois moins lourd)
      const q = step(t, T, 75)
      const salut = seg(q, 0.2, 0.9) * (1 - seg(q, 2.6, 3.3))
      poseSkin($('.perso', root), {
        k: K,
        yaw: 28 + 16 * wave(q, T, 1, 0.4),
        pitch: -8,
        roll: 4 * wave(q, T, 1, 2),
        bob: 1.1 * wave(q, T, 2),
        parts: {
          head: [4 + 3 * wave(q, T, 2, 1), -8 * wave(q, T, 1), 0],
          ra: [-8 + 12 * wave(q, T, 2, 0.5), 0, lerp(26 + 7 * wave(q, T, 1), 138 + 16 * wave(q, T, 9), salut)],
          la: [10 + 12 * wave(q, T, 2, 2), 0, -26 - 7 * wave(q, T, 1, 1)],
          rl: [12 + 13 * wave(q, T, 2, 3), 0, 6],
          ll: [-8 + 13 * wave(q, T, 2, 5.4), 0, -6],
          body: [0, 0, 0],
        },
      })
    }
  },
}
