// UsageMeter 1.9 : les limites de toutes les IA, l'heure du blocage, et où continuer.
// Mêmes chiffres d'exemple que sur usagemeter.app.
import { $, $$, CURSEUR, E, dither, lerp, mix, pulse, put, seg, step, tons, wave } from '/kit.js'

const T = 9
const R = 41
const C = 2 * Math.PI * R
const VERT = '#22c55e'
const AMBRE = '#f59e0b'
const ROUGE = '#ef4444'

const AIS = [
  ['gemini.svg', 'Gemini', 69, 'Take the conversation along', '#8ab4ff'],
  ['openai-chatgpt.svg', 'ChatGPT & Codex', 42, 'Open', '#eef2f8'],
  ['grok.svg', 'Grok', 30, 'Open', '#eef2f8'],
]

export default {
  w: 830,
  h: 340,
  seconds: T,
  cs: 6,
  scale: 1.5,
  html: async ({ icon, img }) => {
    const logo = async (f, color) => {
      const svg = await fetch(`/img/${f}`).then((r) => r.text())
      return svg.replace(/<title>.*?<\/title>/, '').replace(/\s(width|height)="[^"]*"/g, '').replace('<svg', `<svg style="color:${color};width:100%;height:100%" fill="currentColor"`)
    }
    const stack = [
      ['vuedotjs', '#4fc08d', 'Vue'],
      ['nextdotjs', '#eef2f8', 'Next.js'],
      ['rust', '#dea584', 'Rust'],
      ['tauri', '#24c8d8', 'Tauri'],
    ]
    return `
    <style>
      .um .pop { position: absolute; left: 62px; top: 32px; width: 336px; height: 276px; border-radius: 18px; background: #0b0b0e; border: 1px solid rgb(255 255 255 / .11); overflow: hidden }
      .um .tete { display: flex; align-items: center; gap: 8px; height: 42px; padding: 0 14px; border-bottom: 1px solid rgb(255 255 255 / .07); font-weight: 600; font-size: 13px; letter-spacing: -.01em }
      .um .tete .logo { width: 20px; height: 20px }
      .um .vue { position: absolute; inset: 42px 0 0 0; padding: 16px 16px 0 }
      .um .anneau { position: absolute; left: 18px; top: 16px; width: 100px; height: 100px }
      .um .pct { position: absolute; left: 18px; top: 48px; width: 100px; text-align: center; font-size: 24px; font-weight: 600; letter-spacing: -.04em; line-height: 1 }
      .um .sous { position: absolute; left: 18px; top: 75px; width: 100px; text-align: center; font-size: 10px; color: var(--encre-2); line-height: 1 }
      .um .droite { position: absolute; left: 136px; top: 24px; right: 12px }
      .um .barre { position: relative; height: 6px; border-radius: 9px; background: #232329; overflow: hidden }
      .um .barre i { position: absolute; inset: 0 auto 0 0; border-radius: 9px }
      .um .ligne { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 6px; color: #d4d4d8 }
      .um .ia { display: flex; align-items: center; gap: 11px; height: 51px; border-top: 1px solid rgb(255 255 255 / .07) }
      .um .ia .ic { width: 17px; height: 17px; flex: none }
      .um .ia .b { margin-left: auto; font-size: 11.5px; font-weight: 600; line-height: 1; padding: 8px 11px; border-radius: 9px; background: #1b1b20; white-space: nowrap }
      .um .ia .b.go { background: ${VERT}; color: #06130a }
      .um .prix { position: absolute; display: inline-flex; align-items: center; gap: 6px; padding: 6px 10px 6px 8px; border-radius: 99px; background: #0d2416; border: 1px solid #1d6b3a; color: #4ade80; font-size: 11.5px; font-weight: 500; white-space: nowrap }
    </style>
    <article class="case large um fill">
      <canvas class="abs pix" style="left:0;top:0;width:830px;height:340px"></canvas>
      <div class="pop">
        <div class="tete"><span class="logo">${img('usagemeter.webp')}</span>UsageMeter<span style="font-size:10px;font-weight:500;color:var(--encre-2);border:1px solid rgb(255 255 255 / .14);border-radius:99px;padding:2px 7px;line-height:1.2">Demo</span><span class="puce" style="margin-left:auto;padding:3px 9px 3px 7px"><span style="width:12px;height:12px">${await logo('claude.svg', '#d97757')}</span>Claude</span></div>
        <div class="vue a">
          <svg class="anneau" viewBox="0 0 100 100"><circle cx="50" cy="50" r="${R}" fill="none" stroke="#232329" stroke-width="9"/><circle class="arc" cx="50" cy="50" r="${R}" fill="none" stroke-width="9" stroke-linecap="round" transform="rotate(-90 50 50)"/></svg>
          <div class="pct mono tnum"></div><div class="sous">Session</div>
          <div class="droite">
            <p style="font-size:11px;color:var(--encre-2);line-height:1.2">Resets in</p>
            <p class="mono tnum" style="font-size:20px;font-weight:600;letter-spacing:-.03em;line-height:1.25"><span class="reste"></span></p>
            <p class="rythme" style="font-size:12px;font-weight:600;margin-top:11px;line-height:1.35"></p>
          </div>
          <div class="abs" style="left:18px;right:18px;top:138px">
            <div class="ligne"><span>This week</span><b class="mono" style="color:#4ade80;font-weight:600">63%</b></div><div class="barre"><i style="width:63%;background:${VERT}"></i></div>
            <div class="ligne" style="margin-top:14px"><span>Today's budget</span><b class="mono" style="font-weight:600">8 / 12 pts</b></div><div class="barre"><i style="width:66%;background:${VERT}"></i></div>
          </div>
        </div>
        <div class="vue b">
          <p style="font-size:17px;font-weight:700;letter-spacing:-.03em;line-height:1.2"><span style="color:#f87171">Claude is back in 1 h 10</span></p>
          <p style="font-size:12px;color:var(--encre-2);margin:3px 0 11px">Where to continue?</p>
          ${(await Promise.all(AIS.map(async ([f, n, p, b, c], i) => `<div class="ia"><span class="ic">${await logo(f, c)}</span><span style="line-height:1.25"><b style="font-size:13px;font-weight:600">${n}</b><br><span style="font-size:11px;color:var(--encre-2)"><b class="mono" style="color:#4ade80;font-weight:600">${p}%</b> left</span></span><span class="b${i ? '' : ' go'}">${b}</span></div>`))).join('')}
        </div>
      </div>
      <span class="prix mono"></span>
      ${CURSEUR}
      <span class="etiquette statut" style="left:auto;right:20px;top:20px"><i class="point"></i>Online</span>
      <div class="abs" style="left:486px;right:26px;top:70px">
        <div class="ident"><span class="logo" style="width:52px;height:52px">${img('usagemeter.webp')}</span><div><div class="titre nom">UsageMeter</div><div class="meta" style="margin-top:7px">Product · v1.9 · Link 1.0</div></div></div>
        <p class="pitch" style="margin-top:20px">Your limits on Claude, ChatGPT, Gemini and Grok, side by side. It tells you when you will be blocked, and where to continue.</p>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:20px">${(await Promise.all(stack.map(async ([id, c, n]) => `<span class="puce">${await icon('simple', id, c)}${n}</span>`))).join('')}</div>
      </div>
    </article>`
  },
  play(root) {
    const canvas = $('canvas', root)
    const [a, b] = [$('.vue.a', root), $('.vue.b', root)]
    const arc = $('.arc', root)
    const rows = $$('.ia', root)
    const go = $('.b.go', root)
    const cur = $('.curseur', root)
    const prix = $('.prix', root)
    const ramps = { v: tons('#22c55e', '#0f1217', 4, 0.4), r: tons('#ef4444', '#0f1217', 4, 0.36) }
    // la session monte réponse après réponse, puis bute sur la limite
    const PAS = [[0.9, 84, 89], [1.8, 89, 95], [2.7, 95, 100]]
    // il est 16 h 08 au début, la session repart à 17 h 34
    const HEURES = [['1 h 26', '4:31 PM'], ['1 h 21', '4:28 PM'], ['1 h 15', '4:25 PM'], ['1 h 10', '']]
    return (t) => {
      let v = 84
      for (const [t0, , to] of PAS) v = lerp(v, to, seg(t, t0, t0 + 0.45, E.out))
      const back = seg(t, 7.9, 8.6)
      v = lerp(v, 84, back)
      const bloque = seg(t, 3.0, 3.2, E.lin) * (1 - seg(t, 7.8, 8, E.lin))

      const s = step(t, T, 12)
      dither(canvas, {
        ramp: bloque > 0.5 ? ramps.r : ramps.v,
        blobs: [
          { x: 120 + 16 * wave(s, T, 1), y: 90, r: 230, k: 0.8 },
          { x: 330, y: 318 + 10 * wave(s, T, 1, 1), rx: 200, ry: 170, k: 0.7 },
        ],
      })

      const color = mix(AMBRE, ROUGE, seg(v, 96, 99.5, E.lin))
      arc.setAttribute('stroke', color)
      arc.setAttribute('stroke-dasharray', `${(C * v) / 100} ${C}`)
      $('.pct', root).textContent = `${Math.round(v)}%`
      const [reste, heure] = HEURES[v < 88 ? 0 : v < 94 ? 1 : v < 99.5 ? 2 : 3]
      $('.reste', root).textContent = reste
      const r = $('.rythme', root)
      r.innerHTML = heure ? `At this pace:<br>blocked around ${heure}` : 'Session limit reached'
      r.style.color = color

      // le prix de chaque réponse
      const k = PAS.findIndex(([t0]) => t < t0 + 0.85)
      const [t0, from, to] = PAS[k < 0 ? 2 : k]
      const p = pulse(t, t0 - 0.12, t0 + 0.14, t0 + 0.62, t0 + 0.84, E.back)
      prix.textContent = `+${to - from}% of your session`
      prix.style.left = '316px'
      prix.style.top = '100px'
      put(prix, { o: Math.min(1, p), y: 8 * (1 - p), s: 0.9 + 0.1 * p })

      // bloqué : la vue bascule
      const sw = seg(t, 3.55, 4.05) * (1 - seg(t, 7.5, 8))
      put(a, { o: 1 - sw, x: -26 * sw })
      put(b, { o: sw, x: 26 * (1 - sw) })
      rows.forEach((el, i) => {
        const q = seg(t, 3.8 + i * 0.13, 4.3 + i * 0.13, E.expo)
        put(el, { o: q, y: 10 * (1 - q) })
      })

      // le curseur emporte la discussion
      const m = seg(t, 4.7, 5.5)
      const press = pulse(t, 5.6, 5.68, 5.74, 5.86, E.lin, E.lin)
      put(cur, { o: seg(t, 4.6, 4.8) * (1 - seg(t, 6.9, 7.2)), x: lerp(410, 318, m), y: lerp(318, 174, m), s: 1 - 0.12 * press })
      const fait = t > 5.75 && t < 7.9
      go.textContent = fait ? '✓ Ready in Gemini' : 'Take the conversation along'
      go.style.transform = `scale(${1 - 0.05 * press})`
      go.style.background = fait ? '#0d2416' : VERT
      go.style.color = fait ? '#4ade80' : '#06130a'
    }
  },
}
