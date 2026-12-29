// Faithful PiloteEdition : les vraies textures du pack, version après version. Le passage de l'une à l'autre se fait en tramage.
import { $, E, carte, clamp, rng, seg } from '/kit.js'

const T = 7.5
const VERSIONS = ['classic', 'mine', 'mine-darker']
const NOMS = ['Classic', 'Mine', 'Mine Darker']
const LARG = [62, 48, 88]
const W = 205
const H = 107
// 0 paladium, 1 titane, 2 améthyste, 3 findium, 4 paladium vert, 5 trixium, 6 diamant, 7 or, . pierre
const MUR = ['.......3.....', '.22......33..', '..2...0......', '.....00....5.', '.7.......4...', '.77..6..44...', '....66.......']
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16)

export default {
  w: 410,
  h: 330,
  seconds: T,
  html: ({ img }) =>
    `<style>
      .fa .sel { position: absolute; left: 91px; top: 171px; width: 228px; height: 31px; border-radius: 99px; background: #07080b; border: 1px solid rgb(226 234 248 / .16); z-index: 5 }
      .fa .sel span { position: absolute; top: 0; height: 29px; display: grid; place-items: center; font-size: 11.5px; font-weight: 600; letter-spacing: -.01em; z-index: 2 }
      .fa .sel i { position: absolute; top: 3px; height: 23px; border-radius: 99px; background: #eef2f8 }
    </style>
    <div class="fa fill">` +
    carte({
      logo: img('faithful.webp'),
      nom: 'Faithful PiloteEdition',
      meta: 'Open source · v2.1.10 · pixel art',
      statut: 'Open source',
      acc: '#4ade80',
      pitch: 'A texture pack for Paladium: a one-pixel outline on every ore, and two versions made for mining. No x-ray.',
      scene: `<canvas class="mur pix" width="${W}" height="${H}" style="width:410px;height:214px"></canvas>
        <div class="sel"><i></i>${NOMS.map((n, i) => `<span style="left:${10 + LARG.slice(0, i).reduce((a, b) => a + b, 0) + i * 4}px;width:${LARG[i]}px">${n}</span>`).join('')}</div>`,
    }) +
    '</div>',
  async play(root) {
    const ctx = $('.mur', root).getContext('2d')
    const plans = await Promise.all(
      VERSIONS.map(async (v) => {
        const im = new Image()
        im.src = `/img/faithful/${v}.png`
        await im.decode()
        const c = Object.assign(document.createElement('canvas'), { width: W, height: H })
        const g = c.getContext('2d')
        MUR.forEach((ligne, y) => [...ligne].forEach((k, x) => g.drawImage(im, (k === '.' ? 8 : +k) * 16, 0, 16, 16, x * 16 - 1, y * 16 - 2, 16, 16)))
        return g.getImageData(0, 0, W, H).data
      }),
    )
    const out = ctx.createImageData(W, H)
    const alea = rng(5)
    const grain = Array.from({ length: 14 * 8 }, () => alea())
    const pill = $('.sel i', root)
    const noms = [...root.querySelectorAll('.sel span')]
    const xs = LARG.map((_, i) => 10 + LARG.slice(0, i).reduce((a, b) => a + b, 0) + i * 4)
    const D = T / 3
    return (t) => {
      const u = ((t % T) + T) % T
      const k = Math.min(2, Math.floor(u / D + 1e-6))
      const n = (k + 1) % 3
      const p = seg(u - k * D, D - 0.75, D, E.lin)
      const [a, b] = [plans[k], plans[n]]
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          // chaque bloc bascule à son tour, de gauche à droite, pixel par pixel
          const bx = Math.floor((x + 1) / 16)
          const by = Math.floor((y + 2) / 16)
          const local = clamp((p * 1.9 - (bx / 13) * 0.6 - grain[by * 14 + bx] * 0.25) / 0.5)
          const src = local > BAYER[(y & 3) * 4 + (x & 3)] ? b : a
          const i = (y * W + x) * 4
          out.data[i] = src[i]
          out.data[i + 1] = src[i + 1]
          out.data[i + 2] = src[i + 2]
          out.data[i + 3] = 255
        }
      }
      ctx.putImageData(out, 0, 0)
      const m = seg(u - k * D, D - 0.55, D - 0.1, E.inOut)
      pill.style.left = `${xs[k] + (xs[n] - xs[k]) * m}px`
      pill.style.width = `${LARG[k] + (LARG[n] - LARG[k]) * m}px`
      noms.forEach((el, i) => (el.style.color = (i === k ? 1 - m : i === n ? m : 0) > 0.5 ? '#07080b' : '#aab2c0'))
    }
  },
}
