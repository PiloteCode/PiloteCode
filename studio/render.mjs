// Dessine les GIF du profil : chaque scène est une page aux couleurs de pilotecode.com,
// calculée image par image dans Chromium, puis encodée.
//
//   node render.mjs                     tous les GIF
//   node render.mjs hero usagemeter     ceux-là seulement
//   node render.mjs hero --stills 6     une planche de 6 instants, sans encoder
//
// Les GIF vont dans ../assets, les planches dans out/. CHROMIUM=/chemin/vers/chrome si Playwright
// n'a pas le sien (sinon : npx playwright-core install chromium-headless-shell).
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import sharp from 'sharp'

const run = promisify(execFile)
const HERE = path.dirname(fileURLToPath(import.meta.url))
const SRC = path.join(HERE, 'src')
const OUT = path.join(HERE, '../assets')
const VUE = path.join(HERE, 'out')
const TMP = path.join(HERE, 'frames')
const MOD = path.join(HERE, 'node_modules')
const FFMPEG = path.join(MOD, 'ffmpeg-static/ffmpeg')
const GIFSICLE = path.join(MOD, 'gifsicle/vendor/gifsicle')

const args = process.argv.slice(2)
const flag = (name, dflt) => {
  const i = args.indexOf(`--${name}`)
  return i < 0 ? dflt : args.splice(i, 2)[1]
}
const stills = Number(flag('stills', 0))
const at = flag('at', '')
const workers = Number(flag('workers', 3)) // scènes à la fois
const PAGES = Number(flag('pages', 4)) // pages par scène
const keep = Number(flag('keep', 0)) // garder les images dans frames/

const MIME = { '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2', '.html': 'text/html' }
const FONTS = { '/fonts/geist.woff2': 'geist/dist/fonts/geist-sans/Geist-Variable.woff2', '/fonts/geist-mono.woff2': 'geist/dist/fonts/geist-mono/GeistMono-Variable.woff2', '/fonts/source-sans.woff2': '@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2' }
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x').pathname
  let file
  if (FONTS[url]) file = path.join(MOD, FONTS[url])
  else if (url.startsWith('/lucide/')) file = path.join(MOD, 'lucide-static/icons', path.basename(url))
  else if (url.startsWith('/simple/')) file = path.join(MOD, 'simple-icons/icons', path.basename(url))
  else if (url === '/stage') {
    res.writeHead(200, { 'content-type': 'text/html' })
    return res.end('<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/style.css"><body><div id="s"></div><script type="module" src="/stage.js"></script></body>')
  } else file = path.join(SRC, path.normalize(url))
  fs.readFile(file, (err, data) => {
    if (err) return res.writeHead(404).end()
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] ?? 'application/octet-stream' }).end(data)
  })
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const base = `http://127.0.0.1:${server.address().port}`

const all = fs.readdirSync(path.join(SRC, 'scenes')).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3))
const wanted = args.length ? args : all
fs.mkdirSync(OUT, { recursive: true })
fs.mkdirSync(VUE, { recursive: true })

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--no-sandbox', '--font-render-hinting=none', '--force-color-profile=srgb'] })

async function open(name, scale = 2) {
  const ctx = await browser.newContext({ deviceScaleFactor: scale })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => console.error(`  ! ${name}: ${e.message}`))
  page.on('console', (m) => m.type() === 'error' && console.error(`  ! ${name}: ${m.text()}`))
  await page.goto(`${base}/stage?scene=${name}`)
  await page.waitForFunction(() => window.ready, null, { timeout: 6000 })
  const info = await page.evaluate(() => window.info)
  await page.setViewportSize({ width: info.w, height: info.h })
  const shot = async (t) => {
    await page.evaluate((x) => window.seek(x), t)
    return page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: info.w, height: info.h } })
  }
  return { ctx, info, shot }
}

/** Écart moyen entre deux images (0 à 255) : la boucle doit finir comme elle commence. */
async function gap(a, b) {
  const [x, y] = await Promise.all([a, b].map((p) => sharp(p).removeAlpha().raw().toBuffer()))
  let sum = 0
  for (let i = 0; i < x.length; i++) sum += Math.abs(x[i] - y[i])
  return sum / x.length
}

async function sheet(name) {
  const { ctx, info, shot } = await open(name)
  const times = at ? at.split(',').map(Number) : Array.from({ length: stills }, (_, i) => (i / stills) * info.seconds)
  const cols = info.w > 600 ? 1 : Math.min(3, times.length)
  const k = info.w > 600 ? 1.35 : 1.5
  const W = Math.round(info.w * k)
  const H = Math.round(info.h * k)
  const parts = []
  for (const [i, t] of times.entries()) {
    const png = await sharp(await shot(t)).resize(W, H).toBuffer()
    parts.push({ input: png, left: 8 + (i % cols) * (W + 8), top: 8 + Math.floor(i / cols) * (H + 8) })
  }
  const file = path.join(VUE, `${name}.png`)
  await sharp({ create: { width: cols * (W + 8) + 8, height: Math.ceil(times.length / cols) * (H + 8) + 8, channels: 3, background: '#0d1117' } }).composite(parts).png().toFile(file)
  await ctx.close()
  console.log(file)
}

async function gif(name) {
  const t0 = Date.now()
  const { info, ctx } = await open(name)
  await ctx.close()
  const pages = await Promise.all(Array.from({ length: PAGES }, () => open(name, info.scale)))
  const dir = path.join(TMP, name)
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const n = Math.round((info.seconds * 100) / info.cs)
  const files = Array.from({ length: n }, (_, i) => path.join(dir, `${String(i).padStart(4, '0')}.png`))
  // Une image ne dépend que de son instant : les pages se partagent la boucle.
  let next = 0
  await Promise.all(
    pages.map(async ({ shot }) => {
      while (next < n) {
        const i = next++
        fs.writeFileSync(files[i], await shot((i * info.cs) / 100))
      }
    }),
  )
  const seam = await gap(fs.readFileSync(files[0]), await pages[0].shot(info.seconds))
  await Promise.all(pages.map((p) => p.ctx.close()))
  const file = path.join(OUT, `${name}.gif`)
  const raw = path.join(dir, 'raw.gif')
  // Une seule palette pour toute la boucle, sans bruit ajouté : net, et bien plus léger qu'une palette par image.
  const filter = `split[a][b];[a]palettegen=max_colors=${info.colors}:stats_mode=full:reserve_transparent=1[p];[b][p]paletteuse=dither=none:diff_mode=rectangle:alpha_threshold=128`
  await run(FFMPEG, ['-v', 'error', '-y', '-framerate', `100/${info.cs}`, '-i', path.join(dir, '%04d.png'), '-vf', filter, raw])
  await run(GIFSICLE, ['-O3', `--lossy=${info.lossy}`, '--loopcount=0', raw, '-o', file], { maxBuffer: 1 << 26 })
  const kb = Math.round(fs.statSync(file).size / 1024)
  if (!keep) fs.rmSync(dir, { recursive: true, force: true })
  console.log(`${name.padEnd(16)} ${info.w * info.scale}×${info.h * info.scale}  ${n} images  ${info.seconds} s  ${String(kb).padStart(5)} Ko  raccord ${seam.toFixed(3)}  ${((Date.now() - t0) / 1000).toFixed(0)} s`)
  return { name, kb, seam }
}

const queue = [...wanted]
const done = []
await Promise.all(
  Array.from({ length: Math.min(workers, queue.length, os.cpus().length) }, async () => {
    while (queue.length) {
      const name = queue.shift()
      done.push(stills || at ? await sheet(name) : await gif(name))
    }
  }),
)
await browser.close()
server.close()
if (!stills && !at) {
  console.log(`total ${done.reduce((s, d) => s + d.kb, 0)} Ko`)
  const bad = done.filter((d) => d.seam > 0.6)
  if (bad.length) console.log(`boucle à revoir : ${bad.map((d) => d.name).join(', ')}`)
}
