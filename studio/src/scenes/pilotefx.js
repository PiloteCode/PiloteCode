// PiloteFX : de vrais avatars, rendus par le moteur du site (img/pfx/*.strip.webp : 19 images à 80 ms).
import { $, CURSEUR, E, carte, caretOn, dither, lerp, put, seg, tons } from '/kit.js'

const N = 19
const DT = 0.08
const STYLES = ['thunder', 'synthesizer', 'sonar', 'bassline', 'arcane']
const VIGNETTES = ['thunder', 'kaleido', 'aurora', 'sonar', 'blockbuster', 'synthesizer', 'dot-pop', 'bassline', 'mercury', 'arcane', 'hyperdrive', 'lava']
const D = N * DT
const T = D * STYLES.length
const pos = (i) => [190 + (i % 4) * 50, 33 + Math.floor(i / 4) * 50]

export default {
  w: 410,
  h: 330,
  seconds: T,
  cs: 8,
  lossy: 60,
  html: async ({ img }) =>
    `<style>
      .fx .avatar { position: absolute; left: 28px; top: 50px; width: 112px; height: 112px; border-radius: 50%; background: #16181d; padding: 4px }
      .fx .avatar canvas { width: 104px; height: 104px; border-radius: 50% }
      .fx .avatar i { position: absolute; right: 7px; bottom: 7px; width: 22px; height: 22px; border-radius: 50%; background: #23a55a; border: 4px solid #07080b }
      .fx .champ { position: absolute; left: 20px; top: 172px; width: 128px; height: 28px; border-radius: 8px; background: #0d0f14; border: 1px solid rgb(226 234 248 / .14); display: flex; align-items: center; padding: 0 10px; font-size: 12px; font-weight: 600; letter-spacing: .02em }
      .fx .vig { position: absolute; width: 42px; height: 42px; border-radius: 50%; overflow: hidden }
      .fx .vig img { width: 100%; height: 100% }
      .fx .vise { position: absolute; left: -4px; top: -4px; width: 50px; height: 50px; border-radius: 50%; border: 2px solid #7cbdff }
    </style>
    <div class="fx fill">` +
    carte({
      logo: img('pilotefx.svg'),
      nom: 'PiloteFX',
      meta: 'Product · 60 styles',
      acc: '#7cbdff',
      pitch: 'Animated profile pictures for Discord and Twitch. Pick a style, type your nickname, export the GIF.',
      scene: `<canvas class="fill pix fond" style="width:410px;height:214px"></canvas>
        <div class="avatar"><canvas width="208" height="208"></canvas><i></i></div>
        <div class="champ">PILOTE<i class="caret" style="background:#7cbdff;width:1.5px;margin-left:2px"></i></div>
        ${VIGNETTES.map((v, i) => `<span class="vig" style="left:${pos(i)[0]}px;top:${pos(i)[1]}px">${img(`pfx/${v}.webp`)}</span>`).join('')}
        <span class="vise"></span>
        <span class="meta abs" style="left:190px;top:187px;font-size:8.5px">GIF · MP4 · WebM · APNG</span>
        ${CURSEUR}`,
    }) +
    '</div>',
  async play(root) {
    dither($('.fond', root), { ramp: tons('#7cbdff', '#07080b', 4, 0.26), blobs: [{ x: 84, y: 106, r: 170, k: 0.9 }, { x: 400, y: 10, r: 150, k: 0.5 }] })
    const ctx = $('.avatar canvas', root).getContext('2d')
    const bandes = await Promise.all(STYLES.map(async (s) => { const i = new Image(); i.src = `/img/pfx/${s}.strip.webp`; await i.decode(); return i }))
    const cur = $('.curseur', root)
    const vise = $('.vise', root)
    const rang = STYLES.map((s) => VIGNETTES.indexOf(s))
    return (t) => {
      const u = ((t % T) + T) % T
      const k = Math.min(STYLES.length - 1, Math.floor(u / D + 1e-6))
      const v = u - k * D
      ctx.drawImage(bandes[k], Math.min(N - 1, Math.round(v / DT)) * 216, 0, 216, 216, 0, 0, 208, 208)
      // le curseur part vers la vignette suivante avant la fin du style en cours
      const [ax, ay] = pos(rang[k])
      const [bx, by] = pos(rang[(k + 1) % STYLES.length])
      const m = seg(v, D - 0.62, D - 0.14, E.inOut)
      put(cur, { x: lerp(ax, bx, m) + 24, y: lerp(ay, by, m) + 25, s: 1 - 0.14 * seg(v, D - 0.12, D - 0.02, E.lin) + (v < 0.1 ? -0.1 : 0) })
      const pop = 1 + 0.16 * (1 - seg(v, 0, 0.3, E.out))
      vise.style.transform = `translate(${ax}px, ${ay}px) scale(${pop})`
      $('.caret', root).style.opacity = caretOn(t) ? 1 : 0
    }
  },
}
