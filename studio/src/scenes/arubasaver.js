// ArubaSaver : projet client, donc aucun écran réel ici. Un commutateur dessiné, sa configuration, et la sauvegarde de la nuit.
import { $, $$, E, TAU, carte, clamp, dither, put, rng, seg, tons } from '/kit.js'

const T = 8
const OR = '#f4a63a'
const CONF = [['', 'vlan 20'], ['', '  name "office"'], ['-', '  untagged 1-8'], ['+', '  untagged 1-12']]
const CABLES = [[1, 60, '#3b7cff'], [3, 104, '#4ade80'], [4, 166, '#3b7cff'], [6, 206, '#f4a63a'], [8, 268, '#a78bfa'], [9, 318, '#4ade80'], [11, 372, '#3b7cff']]
const X0 = 104
const PAS = 23.4

const chemin = ([port, bas]) => {
  const x = X0 + port * PAS + 9
  return `M${x} 153 C${x} 184 ${bas} 176 ${bas} 222`
}

export default {
  w: 410,
  h: 330,
  seconds: T,
  html: async ({ icon, img }) =>
    `<style>
      .ar .conf { position: absolute; left: 124px; top: 14px; width: 142px; height: 88px; padding: 9px 0; font-size: 10px; line-height: 17.5px; overflow: hidden }
      .ar .conf p { white-space: pre; padding: 0 10px }
      .ar .hist { position: absolute; left: 274px; top: 14px; width: 120px; height: 88px; overflow: hidden }
      .ar .jour { position: absolute; left: 0; right: 0; height: 29px; display: flex; align-items: center; justify-content: space-between; padding: 0 10px; font-size: 10px; border-bottom: 1px solid rgb(226 234 248 / .07) }
      .ar .jour svg { width: 13px; height: 13px; color: var(--vert) }
      .ar .etat { position: absolute; left: 16px; top: 76px; font-size: 10.5px; font-weight: 600; line-height: 1; padding: 7px 9px; border-radius: 8px; white-space: nowrap }
    </style>
    <div class="ar fill">` +
    carte({
      logo: img('arubasaver.svg'),
      nom: 'ArubaSaver',
      meta: 'Client work · v3.7 · web service',
      statut: 'Active',
      acc: OR,
      pitch: 'Backs up the Aruba switches of a whole network on schedule, compares the versions and warns when one moved.',
      scene: `<canvas class="fill pix" style="width:410px;height:214px"></canvas>
        <span class="etat a1" style="background:#3a2a0c;color:${OR}">1 change</span><span class="etat a2" style="background:#0d2a18;color:var(--vert)">Saved</span>
        <div class="panneau conf mono">${CONF.map(([s, l]) => `<p data-s="${s}">${s || ' '}${l}</p>`).join('')}</div>
        <div class="panneau hist mono">${['Mon', 'Tue', 'Wed', 'Thu'].map((j) => `<div class="jour"><span>${j} <span style="color:var(--encre-2)">02:00</span></span>${j === 'Thu' ? '' : ''}__V__</div>`).join('')}</div>
        <svg class="abs" style="left:0;top:0" width="410" height="214" viewBox="0 0 410 214" fill="none">
          ${CABLES.map((c) => `<path d="${chemin(c)}" stroke="#000" stroke-opacity=".5" stroke-width="7"/><path class="cable" d="${chemin(c)}" stroke="${c[2]}" stroke-width="4"/>`).join('')}
          <rect x="16" y="112" width="378" height="50" rx="9" fill="#1b1f27"/><rect x="16.5" y="112.5" width="377" height="49" rx="8.5" stroke="#fff" stroke-opacity=".13"/><rect x="16" y="156" width="378" height="6" rx="3" fill="#0e1116"/>
          <rect x="28" y="123" width="26" height="4" rx="2" fill="#fff" fill-opacity=".75"/><rect x="28" y="131" width="44" height="3" rx="1.5" fill="#fff" fill-opacity=".22"/><circle class="alim" cx="31" cy="145" r="2.6" fill="#4ade80"/><circle cx="40" cy="145" r="2.6" fill="#fff" fill-opacity=".16"/><circle cx="49" cy="145" r="2.6" fill="#fff" fill-opacity=".16"/>
          ${[0, 1].map((r) => Array.from({ length: 12 }, (_, i) => `<rect x="${X0 + i * PAS}" y="${119 + r * 19}" width="18" height="15" rx="2.5" fill="#07090d" stroke="#fff" stroke-opacity=".12"/><rect class="led" x="${X0 + i * PAS + 3}" y="${121.5 + r * 19}" width="4" height="2.4" rx=".8" fill="#4ade80"/>`).join('')).join('')}
          ${CABLES.map(([p, , c]) => `<rect x="${X0 + p * PAS + 3.5}" y="143" width="11" height="13" rx="2" fill="${c}"/>`).join('')}
          ${CABLES.map(() => '<circle class="paquet" r="2.2" fill="#fff"/>').join('')}
          <rect class="balai" x="0" y="112" width="16" height="50" fill="${OR}" fill-opacity=".35"/>
        </svg>`.replaceAll('__V__', await icon('lucide', 'check')),
    }) +
    '</div>',
  play(root) {
    dither($('canvas', root), { ramp: tons(OR, '#07080b', 4, 0.3), blobs: [{ x: 350, y: 30, r: 190, k: 0.75 }, { x: 60, y: 214, rx: 200, ry: 90, k: 0.6 }] })
    const conf = $$('.conf p', root)
    const jours = $$('.jour', root)
    const leds = $$('.led', root)
    const cables = $$('.cable', root)
    const paquets = $$('.paquet', root)
    const longueurs = cables.map((c) => c.getTotalLength())
    const alea = rng(3)
    const rythme = leds.map(() => [1 + Math.floor(alea() * 4), alea() * TAU, alea() < 0.72])
    const [a1, a2] = [$('.a1', root), $('.a2', root)]
    return (t) => {
      const debut = t < 1.9
      const fin = seg(t, 1.4, 1.8)
      leds.forEach((l, i) => {
        const [k, ph, actif] = rythme[i]
        const passe = Math.exp(-Math.pow((t - 2.2 - ((i % 12) / 12) * 1.3) / 0.13, 2))
        l.setAttribute('fill', passe > 0.3 ? OR : '#4ade80')
        l.style.opacity = Math.max(passe, actif ? (Math.sin((t / T) * TAU * k * 4 + ph) > -0.35 ? 0.95 : 0.25) : 0.1)
      })
      const b = seg(t, 2.1, 3.6, E.lin)
      const balai = $('.balai', root)
      balai.setAttribute('x', 96 + 290 * b)
      balai.style.opacity = t > 2.1 && t < 3.6 ? 1 : 0
      paquets.forEach((p, i) => {
        const u = ((t / T) * (2 + (i % 2)) + i * 0.37) % 1
        const pt = cables[i].getPointAtLength((i % 2 ? u : 1 - u) * longueurs[i])
        p.setAttribute('cx', pt.x)
        p.setAttribute('cy', pt.y)
      })
      conf.forEach((l, i) => {
        const a = 2.5 + i * 0.28
        const on = debut ? 1 - fin : seg(t, a, a + 0.15, E.out)
        put(l, { o: on, x: debut ? 0 : -6 * (1 - on) })
        const s = l.dataset.s
        const c = debut ? 1 - fin : seg(t, 3.9, 4.15)
        if (s) {
          l.style.background = `rgb(${s === '+' ? '74 222 128' : '255 107 107'} / ${0.2 * c})`
          l.style.color = c > 0.5 ? (s === '+' ? '#4ade80' : '#ff8585') : '#eef2f8'
        }
      })
      // l'historique remonte d'un cran quand la nuit de jeudi est enregistrée
      const nuit = debut ? 1 - fin : seg(t, 5.2, 5.65)
      jours.forEach((j, i) => {
        j.style.top = `${(i - nuit) * 29.2}px`
        j.style.opacity = i === 3 ? nuit : 1
        if (i === 3) j.style.background = `rgb(74 222 128 / ${0.16 * nuit * (debut ? 1 : 1)})`
      })
      const c1 = debut ? 0 : seg(t, 4.0, 4.25, E.back) * (1 - seg(t, 5.3, 5.45))
      const c2 = debut ? 1 - fin : seg(t, 5.45, 5.75, E.back)
      put(a1, { o: clamp(c1), s: 0.85 + 0.15 * c1 })
      put(a2, { o: clamp(c2), s: 0.85 + 0.15 * c2 })
    }
  },
}
