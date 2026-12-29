// Les boutons du README : les pilules de pilotecode.com, en PNG transparents, dans ../assets.
//   node boutons.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { chromium } from 'playwright-core'
const HERE = path.dirname(fileURLToPath(import.meta.url)); const OUT = path.join(HERE, '../assets')
const lucide = (n) => fs.readFileSync(path.join(HERE, `node_modules/lucide-static/icons/${n}.svg`), 'utf8').replace(/<!--[\s\S]*?-->/, '')
const simple = (n, c) => fs.readFileSync(path.join(HERE, `node_modules/simple-icons/icons/${n}.svg`), 'utf8').replace('<svg', `<svg fill="${c}"`).replace(/<title>.*?<\/title>/, '')
const jauge = '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="22" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="8"/><circle cx="32" cy="32" r="22" fill="none" stroke="#22c55e" stroke-width="8" stroke-linecap="round" stroke-dasharray="96 139" transform="rotate(-90 32 32)"/><circle cx="32" cy="32" r="5.5" fill="#22c55e"/></svg>'
const B = [
  ['site', 'pilotecode.com', lucide('arrow-up-right'), 'bleu', true],
  ['usagemeter', 'usagemeter.app', jauge, 'nuit'],
  ['youtube', 'YouTube', simple('youtube', '#ff4d4d'), 'nuit'],
  ['contact', 'Contact me', lucide('mail'), 'nuit'],
  ['chrome', 'Add to Chrome', simple('googlechrome', '#06130a'), 'vert'],
  ['firefox', 'Add to Firefox', simple('firefoxbrowser', '#ff9a4d'), 'nuit'],
  ['app', 'Get the PC app', lucide('monitor-down'), 'nuit'],
]
const font = fs.readFileSync(path.join(HERE, 'node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2')).toString('base64')
const b = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--no-sandbox'] })
const p = await b.newPage({ deviceScaleFactor: 3 })
await p.setContent(`<style>@font-face{font-family:Geist;src:url(data:font/woff2;base64,${font});font-weight:100 900}body{margin:20px;background:transparent}
a{display:inline-flex;align-items:center;gap:8px;height:38px;padding:0 17px;border-radius:99px;font:600 14.5px/1 Geist;letter-spacing:-.01em;color:#eef2f8;margin:4px;box-sizing:border-box;white-space:nowrap}a svg{width:16px;height:16px}
.bleu{background:#2563eb;color:#fff}.nuit{background:#161a21;box-shadow:inset 0 0 0 1px rgb(226 234 248/.16)}.vert{background:#22c55e;color:#06130a}</style>${B.map(([id, t, ic, c, fin]) => `<a id="${id}" class="${c}">${fin ? t + ic : ic + t}</a>`).join('')}`)
await p.evaluate(() => document.fonts.ready)
for (const [id] of B) { const e = p.locator(`#${id}`); const r = await e.boundingBox(); await e.screenshot({ path: path.join(OUT, `btn-${id}.png`), omitBackground: true }); console.log(`btn-${id}.png`, Math.round(r.width) + '×' + Math.round(r.height), fs.statSync(path.join(OUT, `btn-${id}.png`)).size + ' o') }
await b.close()
