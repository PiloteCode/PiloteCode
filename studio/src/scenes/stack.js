// La stack : les outils du site, qui s'allument à leur couleur l'un après l'autre.
import { $$, E, dither, put, seg, tons } from '/kit.js'

const T = 7.2
const OUTILS = [
  ['typescript', 'TypeScript', '#3178c6'], ['nextdotjs', 'Next.js', '#eef2f8'], ['react', 'React', '#61dafb'], ['vuedotjs', 'Vue', '#4fc08d'],
  ['rust', 'Rust', '#dea584'], ['tauri', 'Tauri', '#24c8d8'], ['go', 'Go', '#00add8'], ['php', 'PHP', '#9a9ed4'],
  ['nodedotjs', 'Node.js', '#5fa04e'], ['discorddotjs', 'discord.js', '#7b83ff'], ['postgresql', 'Postgres', '#6a93e8'], ['docker', 'Docker', '#4c8dff'],
  ['proxmox', 'Proxmox', '#e57000'], ['modelcontextprotocol', 'MCP', '#eef2f8'], ['claude', 'Claude', '#d97757'], ['gsap', 'GSAP', '#0ae448'],
]

export default {
  w: 830,
  h: 132,
  seconds: T,
  cs: 6,
  scale: 1.5,
  html: async ({ icon }) => `
    <style>
      .st .o { position: absolute; width: 93px; height: 44px; border-radius: 13px; background: #0b0e13; border: 1px solid rgb(226 234 248 / .1); display: flex; align-items: center; justify-content: center; gap: 7px; font-size: 11.5px; font-weight: 600; letter-spacing: -.02em; white-space: nowrap }
      .st .o svg { width: 15px; height: 15px; flex: none }
    </style>
    <article class="case st fill"><canvas class="fill pix" style="width:830px;height:132px"></canvas>
      ${(await Promise.all(OUTILS.map(async ([id, n], i) => `<div class="o" style="left:${18 + (i % 8) * 100.2}px;top:${17 + Math.floor(i / 8) * 54}px">${await icon('simple', id)}${n}</div>`))).join('')}
    </article>`,
  play(root) {
    dither(root.querySelector('canvas'), { ramp: tons('#3b7cff', '#0f1217', 4, 0.42), blobs: [{ x: 60, y: 0, rx: 260, ry: 120, k: 0.9 }, { x: 800, y: 132, rx: 280, ry: 130, k: 0.9 }] })
    const os = $$('.o', root)
    return (t) => {
      os.forEach((o, i) => {
        // la vague part en haut à gauche et finit en bas à droite
        const a = ((i % 8) * 0.55 + Math.floor(i / 8) * 1.1) % T
        const u = (t - a + T + 0.5) % T
        const on = seg(u, 0, 0.3, E.out) * (1 - seg(u, 1.5, 2.3))
        const c = OUTILS[i][2]
        o.style.color = `color-mix(in srgb, ${c} ${Math.round(on * 100)}%, #7f8998)`
        o.style.borderColor = `color-mix(in srgb, ${c} ${Math.round(on * 60)}%, rgb(226 234 248 / .1))`
        put(o, { y: -3 * Math.sin(Math.PI * seg(u, 0, 0.5, E.lin)) })
      })
    }
  },
}
