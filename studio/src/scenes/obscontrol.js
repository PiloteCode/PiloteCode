// OBSControl 2.0 : une phrase à Claude, et la scène change dans OBS. Les noms d'outils sont ceux du vrai serveur MCP.
import { $, $$, E, carte, clamp, dither, put, rng, seg, tons, typed } from '/kit.js'

const T = 8
const MSG = 'Prepare a break scene: dark, “Back in 5 minutes”.'
const OUTILS = ['obs_scene_create', 'obs_text_set', 'obs_screenshot']

export default {
  w: 410,
  h: 330,
  seconds: T,
  html: async ({ icon, img }) =>
    `<style>
      .obs .msg { position: absolute; right: 214px; top: 47px; width: 172px; padding: 9px 11px; border-radius: 12px 12px 4px 12px; background: #26282e; font-size: 11.5px; line-height: 1.38; min-height: 50px }
      .obs .outil { position: absolute; left: 16px; width: 180px; height: 26px; border-radius: 8px; background: #0d0f14; border: 1px solid rgb(226 234 248 / .1); display: flex; align-items: center; gap: 7px; padding: 0 9px; font-size: 10.5px; color: #c3cad6 }
      .obs .ok { width: 12px; height: 12px; position: relative; flex: none }
      .obs .ok i { position: absolute; inset: 0; border-radius: 50%; border: 1.8px solid #333944; border-top-color: #ff7a2f }
      .obs .ok svg { position: absolute; inset: -1px; width: 14px; height: 14px; color: var(--vert) }
      .obs .ecran { position: absolute; left: 212px; top: 47px; width: 182px; height: 103px; border-radius: 10px; overflow: hidden; background: #000; border: 1px solid rgb(226 234 248 / .16) }
      .obs .dest { position: absolute; top: 160px; width: 87px; height: 26px; border-radius: 8px; background: #0d0f14; border: 1px solid rgb(226 234 248 / .1); display: flex; align-items: center; gap: 6px; padding: 0 8px; font-size: 10.5px; font-weight: 500 }
      .obs .dest svg { width: 12px; height: 12px }
      .obs .dest .point { margin-left: auto; background: #ff4d4d; width: 5px; height: 5px }
    </style>
    <div class="obs fill">` +
    carte({
      logo: img('obscontrol.webp'),
      nom: 'OBSControl',
      meta: 'Open source · v2.0 · native Rust',
      statut: 'Open source',
      acc: '#ff7a2f',
      pitch: 'Claude drives OBS Studio: 69 MCP tools, Twitch and YouTube at the same time, a chat bot and live alerts.',
      scene: `<canvas class="fill pix fond" style="width:410px;height:214px"></canvas>
        <div class="msg"></div>
        ${OUTILS.map((o, i) => `<div class="outil mono" style="top:${105 + i * 31}px"><span class="ok"><i></i>__OK__</span>${o}</div>`).join('').replaceAll('__OK__', await icon('lucide', 'check'))}
        <div class="ecran"><canvas class="jeu pix abs" width="91" height="52" style="left:0;top:0;width:182px;height:104px"></canvas>
          <div class="pause fill" style="background:#0b0c10;display:grid;place-items:center"><b style="font-size:15px;font-weight:600;letter-spacing:-.03em">Back in 5 minutes</b></div>
          <div class="flash fill" style="background:#fff"></div>
          <span class="mono tnum live" style="position:absolute;left:7px;top:7px;background:#e5383b;border-radius:5px;font-size:9px;font-weight:600;line-height:1;padding:3.5px 5px"></span></div>
        <div class="dest" style="left:212px">${await icon('simple', 'twitch', '#a970ff')}Twitch<i class="point"></i></div>
        <div class="dest" style="left:307px">${await icon('simple', 'youtube', '#ff4d4d')}YouTube<i class="point"></i></div>`,
    }) +
    '</div>',
  play(root) {
    const msg = $('.msg', root)
    const outils = $$('.outil', root)
    const pause = $('.pause', root)
    const jeu = $('.jeu', root).getContext('2d')
    const live = $('.live', root)
    dither($('.fond', root), { ramp: tons('#ff7a2f', '#07080b', 4, 0.32), blobs: [{ x: 390, y: 20, r: 210, k: 0.9 }, { x: 40, y: 224, rx: 180, ry: 90, k: 0.45 }] })
    // un petit monde en blocs, qui défile pendant que la scène « Game » est à l'antenne
    const alea = rng(11)
    const haut = Array.from({ length: 30 }, (_, i) => Math.round(9 + 4 * Math.sin(i * 0.62) + 3 * Math.sin(i * 0.23 + 1) + alea() * 2))
    const monde = (d) => {
      jeu.fillStyle = '#17264d'; jeu.fillRect(0, 0, 91, 52)
      jeu.fillStyle = '#22386d'; jeu.fillRect(0, 22, 91, 30)
      jeu.fillStyle = '#f4d58a'; jeu.fillRect(66, 7, 8, 8)
      const px = 5
      const off = Math.round(d)
      for (let i = -1; i < 20; i++) {
        const k = (((i + Math.floor(off / px)) % 30) + 30) % 30
        const x = i * px - (off % px)
        const h = haut[k]
        jeu.fillStyle = '#4fa35a'; jeu.fillRect(x, 52 - h * 2, px, 3)
        jeu.fillStyle = '#7a5637'; jeu.fillRect(x, 55 - h * 2, px, 6)
        jeu.fillStyle = '#4b5160'; jeu.fillRect(x, 61 - h * 2, px, 60)
      }
    }
    return (t) => {
      // image fixe : la scène de pause est prête ; puis on revient au jeu et on refait la demande
      const fin = seg(t, 1.5, 1.85)
      const s0 = t < 1.9
      msg.textContent = s0 ? MSG : typed(MSG, seg(t, 2.0, 3.5, E.lin))
      put(msg, { o: s0 ? 1 - fin : seg(t, 1.95, 2.05, E.lin), y: s0 ? -8 * fin : 0 })
      outils.forEach((o, i) => {
        const a = 3.75 + i * 0.75
        const on = s0 ? 1 - fin : seg(t, a, a + 0.2, E.out)
        const fait = s0 || t > a + 0.55
        put(o, { o: on, y: s0 ? -8 * fin : 7 * (1 - on) })
        $('i', o).style.opacity = fait ? 0 : 1
        $('i', o).style.transform = `rotate(${t * 480}deg)`
        $('svg', o).style.opacity = fait ? 1 : 0
      })
      const noir = s0 ? 1 - seg(t, 1.6, 1.62, E.lin) : seg(t, 4.35, 4.55, E.lin)
      pause.style.opacity = noir
      $('b', pause).style.opacity = s0 ? 1 : seg(t, 5.05, 5.3, E.out)
      $('.flash', root).style.opacity = 0.75 * Math.sin(Math.PI * clamp((t - 5.8) / 0.22))
      if (noir < 1) monde(Math.max(0, t - 1.6) * 13)
      live.textContent = `LIVE 02:14:${String(37 + Math.floor(t)).padStart(2, '0')}`
      $$('.dest .point', root).forEach((p) => (p.style.opacity = Math.floor(t * 2) % 2 ? 0.4 : 1))

    }
  },
}
