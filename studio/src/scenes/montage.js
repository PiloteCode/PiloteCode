// Le montage, dans l'interface de Premiere Pro (couleurs et disposition relevées sur la capture officielle d'Adobe).
// Le moniteur joue 5 secondes d'une vraie vidéo ; la timeline porte les vraies coupes et la vraie forme d'onde.
import { $, clamp, rng } from '/kit.js'

const T = 4.96 // 62 images à 80 ms
const W = 830
const H = 526
const PLANS = [
  { a: 0, b: 1.85, nom: 'cherry_grove.mp4', img: 'cerisiers', zoom: [100, 103.6] },
  { a: 1.85, b: 3.55, nom: 'lake_reveal.mp4', img: 'lac', zoom: [108, 110.4] },
  { a: 3.55, b: 5, nom: 'plains.mp4', img: 'plaine', zoom: [112, 118.2] },
]
const PPS = 113 // pixels par seconde de la timeline
const X0 = 148 // début des pistes, dans le panneau
const tc = (t) => `00:00:0${Math.floor(t)}:${String(Math.floor((t % 1) * 60 + 1e-6)).padStart(2, '0')}`

const I = {
  home: '<path d="M8 1.6 15 8h-2v6H9.7v-4H6.3v4H3V8H1z"/>',
  menu: '<path d="M2 4h12v1.5H2zM2 7.3h12v1.5H2zM2 10.6h12v1.5H2z"/>',
  loupe: '<path d="M10.2 9.2h-.5l-.2-.2a4 4 0 1 0-.5.5l.2.2v.5L12.3 13.3l1-1zM6.5 9.2a2.7 2.7 0 1 1 0-5.4 2.7 2.7 0 0 1 0 5.4z"/>',
  dossier: '<path d="M1.5 3.5h5L8 5h6.5v8.5h-13z"/>',
  bas: '<path d="M3.5 5.5 8 10l4.5-4.5" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  plus2: '<path d="M3 4l4 4-4 4M8.5 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.7"/>',
  cle: '<path d="M14.3 4.3 12 6.6 9.9 6.1 9.4 4l2.3-2.3a4 4 0 0 0-5.2 5L1.7 11.5a1.6 1.6 0 1 0 2.8 2.8l4.8-4.8a4 4 0 0 0 5-5.2z"/>',
  repere: '<path d="M4 2.5h8v7L8 13.5 4 9.5z"/>',
  debut: '<path d="M6.5 8h8M6.5 8l3-2.8M6.5 8l3 2.8M4.5 2.5C3 2.5 3.8 7 2 8c1.8 1 1 5.5 2.5 5.5" fill="none" stroke="currentColor" stroke-width="1.5"/>',
  fin: '<path d="M9.5 8h-8M9.5 8l-3-2.8M9.5 8l-3 2.8M11.5 2.5c1.5 0 .7 4.5 2.5 5.5-1.8 1-1 5.5-2.5 5.5" fill="none" stroke="currentColor" stroke-width="1.5"/>',
  aIn: '<path d="M10 2.5c-2.3 0-1 4.5-3.3 5.5C9 9 7.7 13.5 10 13.5" fill="none" stroke="currentColor" stroke-width="1.5"/>',
  aOut: '<path d="M6 2.5c2.3 0 1 4.5 3.3 5.5C7 9 8.3 13.5 6 13.5" fill="none" stroke="currentColor" stroke-width="1.5"/>',
  recule: '<path d="M9 3.5v9L3 8zM10.5 3.5h2v9h-2z"/>',
  avance: '<path d="M7 3.5v9L13 8zM3.5 3.5h2v9h-2z"/>',
  stop: '<path d="M4 4h8v8H4z"/>',
  preleve: '<path d="M1 9h3.5v4.5H1zM11.5 9H15v4.5h-3.5zM5.5 9h5v4.5h-5zM8 2.5l2.8 3H9v2H7v-2H5.2z"/>',
  photo: '<path fill-rule="evenodd" d="M1.5 4.5h3L5.7 3h4.6l1.2 1.5h3V13h-13zM8 11.2a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2z"/>',
  compare: '<path d="M1 2h8v6H1zM10.5 5.5H15V13H7.5V9.5H9v2h4.5V7h-3z"/>',
  plus: '<path d="M7 3h2v4h4v2H9v4H7V9H3V7h4z"/>',
  cadenas: '<path d="M3.5 7.5h9V14h-9z"/><path d="M5.5 7.5V5a2.5 2.5 0 0 1 4.8-1" fill="none" stroke="currentColor" stroke-width="1.5"/>',
  synchro: '<path d="M1.5 3.5h6v3.7h-6zM1.5 8.8h6v3.7h-6zM9 3.5h5v9H9V11h3.5V5H9z"/>',
  oeil: '<path fill-rule="evenodd" d="M.8 8C2.8 4.8 5.2 3.3 8 3.3S13.2 4.8 15.2 8c-2 3.2-4.4 4.7-7.2 4.7S2.8 11.2.8 8zM8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/><circle cx="8" cy="8" r="1.5"/>',
  micro: '<rect x="5.7" y="1.5" width="4.6" height="8" rx="2.3"/><path d="M3.5 7.5a4.5 4.5 0 0 0 9 0M8 12v2.5" fill="none" stroke="currentColor" stroke-width="1.4"/>',
  aimant: '<path d="M2.5 13V7.5a5.5 5.5 0 0 1 11 0V13h-3.6V7.5a1.9 1.9 0 0 0-3.8 0V13z"/>',
  imbrique: '<path d="M7.2 1.5h1.6v13H7.2zM2 4h4v1.5H2zM10 4h4v1.5h-4zM1 7.3h5v1.5H1zM10 7.3h5v1.5h-5zM2 10.6h4v1.5H2zM10 10.6h4v1.5h-4z"/>',
  lie: '<path d="M1.5 3h13v4h-13zM1.5 8.5h5V13h-5zM8 8l6 3-2.6.7L10 14z"/>',
  fleche: '<path d="M4 1.8 13.2 8.3 8.4 9 5.9 13.2z"/>',
  piste: '<path d="M1.5 4h3M6 4h3M1.5 12h3M6 12h3M1.5 5.5v5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M6 7.2h5V5l4 3-4 3V8.8H6z"/>',
  propage: '<path d="M7.2 2h1.6v12H7.2zM0 8l4-3v2h2.2v2H4v2zM16 8l-4-3v2H9.8v2H12v2z"/>',
  cutter: '<path fill-rule="evenodd" d="M6.3 1.8 14.2 9.7 9.7 14.2 1.8 6.3zM7 6l3 3-1 1-3-3z"/>',
  glisse: '<path d="M1 2.5h1.5v11H1zM13.5 2.5H15v11h-1.5zM3.5 8l3-2.5v1.7h3V5.5l3 2.5-3 2.5V8.8h-3v1.7z"/>',
  plume: '<path d="M10.5 1.5 14.5 5.5 12 8c-.5 3-3 4.5-7.5 5.5L3.8 14 7.3 9.3a1.2 1.2 0 1 0-.8-.7L2 12.2C3 7.5 4.8 5 8 4z"/>',
  rect: '<path d="M2 3.5h12v9H2z"/>',
  main: '<path d="M5 7V3.5a1 1 0 0 1 2 0V7h.5V2.5a1 1 0 0 1 2 0V7h.5V3.5a1 1 0 0 1 2 0V8h.4V6a1 1 0 0 1 1.9 0v4c0 3-1.8 4.8-4.6 4.8-2.5 0-3.6-1.2-4.8-3.3L2.5 8.6c-.6-1.2.9-2 1.7-1z"/>',
  liste: '<path d="M1.5 3.5h3v2h-3zM6 3.5h8.5v2H6zM1.5 7h3v2h-3zM6 7h8.5v2H6zM1.5 10.5h3v2h-3zM6 10.5h8.5v2H6z"/>',
  vignette: '<path d="M2.5 3h11v7.5h-11zM2.5 12h11v1.5h-11z"/>',
  crayon: '<path d="M11.5 1.5l3 3-8.7 8.7-4 1 1-4z"/>',
  poubelle: '<path d="M2.5 4h11v1.5h-11zM6 2h4v1.5H6zM3.7 6.5h8.6L11.6 14H4.4z"/>',
  neuf: '<path d="M2.5 2.5h11v7L9 13.5H2.5z"/>',
  espace: '<path fill-rule="evenodd" d="M1 3h14v10H1zM2.5 4.5v7h3v-7zM7 4.5v7h6.5v-7z"/>',
  partage: '<path d="M8 1l3.5 3.5H9V10H7V4.5H4.5zM2 7h3v1.5H3.5V13h9V8.5H11V7h3v7.5H2z"/>',
  barres: '<path d="M1.5 3h13v2.2h-13zM1.5 6.9h13v2.2h-13zM1.5 10.8h13V13h-13z"/>',
  plein: '<path d="M9.5 1.5h5v5l-1.7-1.7-3 3-1.6-1.6 3-3zM6.5 14.5h-5v-5l1.7 1.7 3-3 1.6 1.6-3 3z"/>',
  chrono: '<path fill-rule="evenodd" d="M6 1h4v1.5H6zM8 3.5a5.7 5.7 0 1 1 0 11.4A5.7 5.7 0 0 1 8 3.5zM7.2 6h1.6v3.8H7.2z"/>',
}
const ic = (n, s = 9, style = '') => `<svg viewBox="0 0 16 16" fill="currentColor" style="width:${s}px;height:${s}px;flex:none;${style}">${I[n]}</svg>`

const css = `
  .pr { position: absolute; left: 0; top: 0; width: ${W}px; height: 443px; background: #000; font: 400 7.7px/1.2 "Source Sans", sans-serif; color: #cfcfcf; letter-spacing: .01em }
  .pr > * , .pr .p > * { position: absolute }
  .pr .p { position: absolute; background: #1d1d1d; overflow: hidden }
  .pr .onglets { left: 10px; right: 8px; top: 6px; display: flex; gap: 15px; align-items: center; white-space: nowrap }
  .pr .onglets span { padding-bottom: 3px; display: inline-flex; align-items: center; gap: 6px }
  .pr .onglets .on { color: #e8e8e8; box-shadow: 0 1.2px #b8b8b8 }
  .pr .tc { color: #2c9bf2; font-weight: 700; font-size: 9px; letter-spacing: .02em; font-variant-numeric: tabular-nums }
  .pr .champ { background: #0e0e0e; border: 1px solid #333; border-radius: 3px; display: flex; align-items: center; justify-content: space-between; padding: 0 4px }
  .pr .btn { width: 14px; height: 13px; border-radius: 3px; display: grid; place-items: center }
  .pr .btn.on { background: #4e4e4e; color: #f0f0f0 }
  .pr .vig img { display: block; width: 100%; height: 100%; object-fit: cover }
  .pr .barre { height: 3.5px; border-radius: 4px; background: #4b4b4b }
  .pr .barre::before, .pr .barre::after { content: ""; position: absolute; top: -1.2px; width: 5.8px; height: 5.8px; border-radius: 50%; border: 1.3px solid #c8c8c8; background: #1d1d1d; box-sizing: border-box }
  .pr .barre::before { left: -3px } .pr .barre::after { right: -3px }
  .pr .bleu { color: #2c9bf2; font-variant-numeric: tabular-nums }
  .pr .rang { left: 0; right: 0; height: 12.5px; display: flex; align-items: center; padding: 0 8px 0 22px; white-space: nowrap }
  .pr .rang .v { margin-left: auto; display: flex; gap: 9px; width: 74px }
  .pr .clip { position: absolute; overflow: hidden; border-left: 1px solid #2f7a80; border-right: 1px solid #0a0a0a; box-sizing: border-box; font-size: 7px; color: #e9f4f4; white-space: nowrap }
  .pr .tete { left: 0; width: ${X0}px; display: flex; align-items: center; gap: 5.5px; padding-left: 34px; box-sizing: border-box; border-top: 1px solid #2b2b2b; color: #b9b9b9; font-size: 7px }
  .pr .tete .n { width: 15px; text-align: center; border-radius: 3px }
  .pr .voie { left: ${X0}px; right: 0; border-top: 1px solid #2b2b2b }
  .montage .bas { position: absolute; left: 0; right: 0; top: 443px; bottom: 0; background: var(--carte); border-top: 1px solid rgb(226 234 248 / .09) }
`

const onglet = (t, on) => `<span${on ? ' class="on"' : ''}>${t}${on ? ic('menu', 7) : ''}</span>`

export default {
  w: W,
  h: H,
  seconds: T,
  cs: 8,
  scale: 1.5,
  lossy: 40,
  html: ({ img }) => {
    const vig = (n, nom, d, i) =>
      `<div class="vig" style="left:${10 + (i % 2) * 91}px;top:${59 + Math.floor(i / 2) * 68}px;width:85px"><div style="height:48px;background:#0b0b0b;overflow:hidden">${n ? img(`montage/${n}.webp`) : '<canvas class="onde" width="128" height="72" style="width:85px;height:48px"></canvas>'}</div><div style="display:flex;justify-content:space-between;margin-top:3.5px;font-size:7px;color:#bdbdbd"><span>${nom}</span><span>${d}</span></div></div>`
    const rang = (y, nom, a = '', b = '', o = {}) =>
      `<div class="rang" style="top:${y}px;${o.titre ? 'padding-left:10px;color:#e4e4e4;font-weight:600' : ''}">${o.fx ? '<i style="margin-right:5px;color:#a8a8a8">fx</i>' : ''}${o.chrono ? `<span style="position:absolute;left:12px;color:${o.chrono === 1 ? '#2c9bf2' : '#8a8a8a'}">${ic('chrono', 7.5)}</span>` : ''}${nom}${a ? `<span class="v bleu"><span class="${o.id ?? ''}">${a}</span><span>${b}</span></span>` : ''}</div>`
    const piste = (y, h, n, type, on) =>
      `<div class="tete" style="top:${y}px;height:${h}px">${ic('cadenas', 7.5)}<span class="n" style="height:${Math.min(h - 2, 30)}px;line-height:${Math.min(h - 2, 30)}px;${on ? 'background:#005fc9;color:#fff;font-weight:600' : ''}">${n}</span>${ic('synchro', 8)}${type === 'v' ? ic('oeil', 8.5) : `<span>M</span><span>S</span>${ic('micro', 8)}`}</div><div class="voie" style="top:${y}px;height:${h}px"></div>`
    const clip = (y, h, a, b, fond, contenu, bord = '#2f7a80') => `<div class="clip" style="left:${X0 + a * PPS}px;top:${y + 1}px;width:${(b - a) * PPS - 0.6}px;height:${h - 1.4}px;background:${fond};border-left-color:${bord}">${contenu}</div>`
    const outils = ['fleche', 'piste', 'propage', 'cutter', 'glisse', 'plume', 'rect', 'main']
    return `<style>${css}</style>
    <article class="case montage fill"><div class="pr">
      <div class="p" style="left:0;top:0;width:${W}px;height:23px">
        <span style="left:15px;top:6px;color:#d0d0d0">${ic('home', 11)}</span>
        <span style="left:43px;top:6.5px;font-size:9px">Import</span><span style="left:77px;top:6.5px;font-size:9px;font-weight:700;color:#fff;box-shadow:0 1.5px #fff">Edit</span><span style="left:102px;top:6.5px;font-size:9px">Export</span>
        <span style="left:0;right:0;top:6.5px;text-align:center;font-size:9px">Fuze_III.prproj</span>
        <span style="right:104px;top:4.5px;background:#116bdc;color:#fff;font-weight:700;font-size:8.5px;border-radius:9px;padding:2px 9px 2.5px">Share</span>
        <span style="right:16px;top:6px;display:flex;gap:13px;color:#c4c4c4">${ic('espace', 11)}${ic('partage', 11)}${ic('barres', 11)}${ic('plein', 10)}</span>
      </div>

      <div class="p" style="left:0;top:25px;width:196px;height:265px">
        <div class="onglets">${onglet('Project: Fuze_III', 1)}${onglet('Effects')}${onglet('Libraries')}</div><span style="right:5px;top:6px">${ic('plus2', 8)}</span>
        <span style="left:10px;top:23.5px;color:#b0b0b0">${ic('dossier', 9)}</span><span style="left:24px;top:24px">Fuze_III.prproj\\Rushes</span>
        <span class="champ" style="left:10px;top:37px;width:104px;height:14px;box-sizing:border-box;justify-content:flex-start">${ic('loupe', 9)}</span><span style="right:11px;top:40px;color:#b5b5b5">24 items</span>
        ${vig('cerisiers', 'cherry_grove.mp4', '3:05', 0)}${vig('lac', 'lake_reveal.mp4', '2:16', 1)}${vig('plaine', 'plains.mp4', '3:51', 2)}${vig('', 'voice_over.wav', '5:00', 3)}
        <div style="left:10px;top:195px;width:176px;height:47px;overflow:hidden"><div class="vig" style="position:absolute;left:0;top:0;width:85px;height:48px">${img('montage/foret.webp')}</div><canvas class="onde2" width="128" height="72" style="position:absolute;left:91px;top:0;width:85px;height:48px"></canvas></div>
        <div style="left:0;right:0;bottom:0;height:20px;background:#1d1d1d;display:flex;align-items:center;gap:7px;padding:0 10px;box-sizing:border-box;color:#b4b4b4"><span style="color:#3fae2a">${ic('crayon', 9)}</span>${ic('liste', 9)}<span class="btn on">${ic('vignette', 9)}</span><i style="width:36px;height:1px;background:#777;position:relative"><i style="position:absolute;left:6px;top:-2.5px;width:5px;height:5px;border-radius:50%;border:1px solid #c8c8c8;background:#1d1d1d"></i></i><span style="margin-left:auto;display:flex;gap:7px">${ic('loupe', 9)}${ic('dossier', 9)}${ic('neuf', 9)}${ic('poubelle', 9)}</span></div>
      </div>

      <div class="p" style="left:198px;top:25px;width:406px;height:265px">
        <div class="onglets">${onglet('Source: (no clips)')}${onglet('Program: Teaser', 1)}</div>
        <canvas class="film" width="480" height="270" style="left:43px;top:22px;width:320px;height:180px"></canvas>
        <span class="tc t1" style="left:12px;top:206px"></span><span class="champ" style="left:70px;top:205px;width:46px;height:12px">Fit${ic('bas', 7)}</span>
        <span class="champ" style="right:81px;top:205px;width:40px;height:12px">Full${ic('bas', 7)}</span><span style="right:64px;top:206.5px;color:#c4c4c4">${ic('cle', 9)}</span><span class="tc" style="right:11px;top:206px;color:#c8c8c8">00:00:05:00</span>
        <svg style="left:10px;top:221px" width="386" height="10">${Array.from({ length: 51 }, (_, i) => `<rect x="${(i * 385) / 50}" y="${i % 10 ? 5 : 1}" width=".8" height="${i % 10 ? 4 : 8}" fill="#7d7d7d"/>`).join('')}</svg>
        <span class="mini" style="left:5.5px;top:220px;color:#3f97f0"><svg viewBox="0 0 10 10" width="9.5" height="9.5"><path d="M1 0h8v6.5L5 10 1 6.5z" fill="currentColor"/></svg></span>
        <div class="barre" style="left:12px;right:12px;top:234px"></div>
        <div style="left:0;right:0;top:245px;display:flex;justify-content:center;gap:11.5px;color:#cdcdcd;padding-left:18px">${ic('repere', 10)}${ic('aIn', 10, 'margin-left:2px')}${ic('aOut', 10)}${ic('debut', 11, 'margin-left:6px')}${ic('recule', 10)}${ic('stop', 10)}${ic('avance', 10)}${ic('fin', 11)}${ic('preleve', 11, 'margin-left:6px')}${ic('photo', 11)}${ic('compare', 11)}</div><span style="right:12px;top:245px;color:#cdcdcd">${ic('plus', 11)}</span>
      </div>

      <div class="p" style="left:606px;top:25px;width:224px;height:265px">
        <div class="onglets">${onglet('Effect Controls', 1)}${onglet('Lumetri Color')}</div><span style="right:5px;top:6px">${ic('plus2', 8)}</span>
        <span class="champ src" style="left:9px;top:25px;width:98px;height:14px;box-sizing:border-box;justify-content:flex-start;overflow:hidden;white-space:nowrap"></span><span class="seq" style="left:111px;top:25px;width:104px;height:14px;box-sizing:border-box;background:#4e4e4e;border-radius:3px;padding:2.5px 5px;color:#f0f0f0;overflow:hidden;white-space:nowrap"></span>
        <div style="left:0;right:0;top:46px;height:1px;background:#333"></div>
        ${rang(51, 'Video', '', '', { titre: 1 })}${rang(64, 'Motion', '', '', { fx: 1 })}${rang(77, 'Position', '960.0', '540.0', { chrono: 2 })}${rang(90, 'Scale', '100.0', '', { chrono: 1, id: 'zoom' })}${rang(103, 'Rotation', '0.0°', '', { chrono: 2 })}${rang(116, 'Anchor Point', '960.0', '540.0', { chrono: 2 })}${rang(131, 'Opacity', '100.0 %', '', { fx: 1 })}${rang(144, 'Time Remapping', '', '', { fx: 1 })}
        <div style="left:0;right:0;top:160px;height:1px;background:#333"></div>
        ${rang(165, 'Audio', '', '', { titre: 1 })}${rang(178, 'Volume', '-3.2 dB', '', { fx: 1 })}${rang(191, 'Channel Volume', '', '', { fx: 1 })}${rang(204, 'Panner', '0.0', '', { fx: 1 })}
        <span class="tc t3" style="left:10px;bottom:7px;font-size:8px"></span><span style="right:10px;bottom:7px;display:flex;gap:7px;color:#b4b4b4">${ic('neuf', 8)}${ic('photo', 9)}</span>
      </div>

      <div class="p" style="left:0;top:292px;width:32px;height:151px">${outils.map((o, i) => `<span style="left:7.5px;top:${5 + i * 17.6}px;width:17px;height:16px;border-radius:4px;display:grid;place-items:center;${i ? 'color:#c2c2c2' : 'background:#056ce6;color:#fff'}">${ic(o, 10.5)}</span>`).join('')}</div>

      <div class="p tl" style="left:34px;top:292px;width:758px;height:151px">
        <span style="left:9px;top:5px;color:#e0e0e0;display:flex;gap:7px;align-items:center"><b style="font-weight:400;font-size:8px">×</b>Teaser ${ic('menu', 7)}</span>
        <span class="tc t2" style="left:10px;top:16px;font-size:10px"></span>
        <span style="left:9px;top:29.5px;display:flex;gap:4px;color:#c4c4c4;align-items:center"><i class="btn on">${ic('imbrique', 9)}</i><i class="btn on">${ic('aimant', 8.5)}</i><i class="btn on">${ic('lie', 9)}</i><i class="btn">${ic('repere', 9)}</i><i class="btn">${ic('cle', 9)}</i><b style="font-size:6px;border:1px solid #8a8a8a;border-radius:2px;padding:0 1.5px;color:#9a9a9a">CC</b></span>
        <svg style="left:${X0}px;top:26px" width="610" height="18">${Array.from({ length: 56 }, (_, i) => `<rect x="${(i * PPS) / 10}" y="${i % 10 ? 13 : 9}" width=".8" height="${i % 10 ? 3 : 7}" fill="#8a8a8a"/>`).join('')}</svg>
        ${[0, 1, 2, 3, 4, 5].map((i) => `<span style="left:${X0 + i * PPS + (i ? -19 : 1)}px;top:25px;color:#b5b5b5;font-size:7px;font-variant-numeric:tabular-nums">${i ? `00:00:0${i}:00` : ':00:00'}</span>`).join('')}
        <div style="left:${X0}px;top:43.5px;width:${5 * PPS}px;height:1.5px;background:#d9d04a"></div>
        ${piste(46, 14, 'V2', 'v')}${piste(60, 37, 'V1', 'v', 1)}${piste(99, 20, 'A1', 'a', 1)}${piste(119, 12, 'A2', 'a')}${piste(131, 12, 'A3', 'a')}
        <div style="left:0;right:0;top:97px;height:2px;background:#000"></div>
        ${clip(46, 14, 1.85, 2.86, '#8b2fb3', '<span style="padding-left:4px;line-height:12px">pixel_smoke.mov</span>', '#d59cf0')}${clip(46, 14, 3.55, 5, '#4a35a8', '<span style="padding-left:4px;line-height:12px">Adjustment Layer</span>', '#9a8cf0')}
        ${PLANS.map((p) => clip(60, 37, p.a, p.b, '#004d53', `<span style="position:absolute;left:4px;top:1.5px">${p.nom}</span><span style="position:absolute;right:4px;top:1.5px;font-style:italic;color:#7fb3b7">fx</span><span class="vig" style="position:absolute;left:0;top:11.5px;width:43px;height:24px">${img(`montage/${p.img}.webp`)}</span><span class="vig" style="position:absolute;right:0;top:11.5px;width:43px;height:24px;opacity:.92">${img(`montage/${p.img}.webp`)}</span>`)).join('')}
        <canvas class="ondes" width="${Math.round(610 * 1.5)}" height="${Math.round(46 * 1.5)}" style="left:${X0}px;top:99px;width:610px;height:46px"></canvas>
        <span class="tete1" style="left:0;top:34px;width:9px;height:9px;color:#3f97f0"><svg viewBox="0 0 10 10" width="9" height="9"><path d="M1 0h8v6.5L5 10 1 6.5z" fill="currentColor"/></svg></span>
        <span class="tete2" style="left:0;top:42px;width:1px;height:109px;background:#3f97f0"></span>
        <div class="barre" style="left:16px;width:560px;top:145px"></div>
      </div>

      <div class="p" style="left:794px;top:292px;width:36px;height:151px">
        <canvas class="vu" width="21" height="201" style="left:7px;top:8px;width:14px;height:134px"></canvas>
        ${['0', '-6', '-12', '-18', '-24', '-36', '-48'].map((d, i) => `<span style="left:24px;top:${5 + i * 20.5}px;font-size:5.8px;color:#a8a8a8">${d}</span>`).join('')}
      </div>
    </div>
    <div class="bas">
      <div class="ident abs" style="left:22px;top:20px;display:flex;align-items:center;gap:13px"><span class="logo" style="width:43px;height:43px;background:#00005b;display:grid;place-items:center"><b style="font:700 21px/1 'Source Sans',sans-serif;color:#9999ff;letter-spacing:-.02em">Pr</b></span><div><div class="titre" style="font-size:29px">Video editing</div><div class="meta" style="margin-top:6px">Freelance · Fuze III, Recube</div></div></div>
      <p class="abs" style="left:372px;right:24px;top:14px;font-size:13.5px;line-height:1.42;color:var(--encre-2)">I edit videos for Fuze III, and produce media for Recube, the studio behind Paladium and NationsGlory. <span style="color:var(--encre)">On screen: 5 seconds of a video that is not out yet.</span></p>
    </div></article>`
  },
  async play(root) {
    const film = $('.film', root).getContext('2d')
    const bande = new Image()
    bande.src = '/img/montage/extrait.webp'
    await bande.decode()
    const env = await fetch('/img/montage/enveloppe.json').then((r) => r.json())
    const niveau = (t) => env[Math.min(env.length - 1, Math.max(0, Math.floor((t / 5) * env.length)))] / 99

    // les formes d'onde : la voix (la vraie enveloppe), les bruitages et la musique
    const o = $('.ondes', root).getContext('2d')
    const alea = rng(21)
    const bloc = (y, h, a, b, fond, clair, f) => {
      const x0 = Math.round(a * PPS * 1.5)
      const x1 = Math.round(b * PPS * 1.5) - 1
      o.fillStyle = fond
      o.fillRect(x0, y * 1.5 + 1, x1 - x0, h * 1.5 - 2)
      o.fillStyle = clair
      for (let x = x0; x < x1; x++) {
        const v = Math.max(1, f(x / 1.5 / PPS, (x - x0) / (x1 - x0)) * (h * 1.5 - 5))
        o.fillRect(x, y * 1.5 + h * 1.5 - 1 - v, 1, v)
      }
      o.fillRect(x0, y * 1.5 + 1, 1, h * 1.5 - 2)
    }
    for (const p of PLANS) bloc(0, 20, p.a, p.b, '#3a05a0', '#939fff', (t) => niveau(t) * (0.8 + 0.2 * alea()))
    const souffle = (t, u) => Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.05)), 1.6) * (0.65 + 0.35 * alea())
    bloc(20, 12, 1.52, 2.02, '#124e01', '#59c823', souffle)
    bloc(20, 12, 2.06, 2.98, '#124e01', '#59c823', (t, u) => Math.exp(-u * 4.2) * (0.7 + 0.3 * alea()))
    bloc(20, 12, 3.24, 3.72, '#124e01', '#59c823', souffle)
    bloc(32, 12, 0, 5, '#92005a', '#f66dd2', (t) => (0.34 + 0.16 * Math.sin(t * 5.1) * Math.sin(t * 1.7)) * (0.72 + 0.28 * alea()))
    // deux sons dans le chutier
    for (const [sel, fond, clair, f] of [['.onde', '#3a05a0', '#939fff', (u) => niveau(u * 5)], ['.onde2', '#92005a', '#f66dd2', (u) => 0.45 + 0.3 * Math.sin(u * 19) * Math.sin(u * 5)]]) {
      const g = $(sel, root).getContext('2d')
      g.fillStyle = '#141414'; g.fillRect(0, 0, 128, 72)
      g.fillStyle = fond; g.fillRect(0, 14, 128, 44)
      g.fillStyle = clair
      for (let x = 0; x < 128; x++) { const v = Math.max(1, f(x / 128) * 38); g.fillRect(x, 36 - v / 2, 1, v) }
    }

    const vu = $('.vu', root).getContext('2d')
    return (t) => {
      const u = ((t % T) + T) % T
      const i = Math.min(61, Math.floor(u / 0.08 + 1e-6))
      film.drawImage(bande, (i % 8) * 480, Math.floor(i / 8) * 270, 480, 270, 0, 0, 480, 270)
      for (const c of ['.t1', '.t2', '.t3']) $(c, root).textContent = tc(u)
      const x = X0 + u * PPS
      $('.tete1', root).style.transform = `translateX(${x - 4}px)`
      $('.tete2', root).style.transform = `translateX(${x}px)`
      $('.mini', root).style.transform = `translateX(${(u / 5) * 385}px)`
      const p = PLANS.find((q) => u < q.b)
      $('.src', root).textContent = `Source • ${p.nom}`
      $('.seq', root).textContent = `Teaser • ${p.nom}`
      $('.zoom', root).textContent = (p.zoom[0] + (p.zoom[1] - p.zoom[0]) * clamp((u - p.a) / (p.b - p.a))).toFixed(1)
      // le vumètre suit la voix, avec une retombée
      const n = Math.max(niveau(u), niveau(u - 0.08) * 0.8, niveau(u - 0.16) * 0.6, 0.12)
      vu.clearRect(0, 0, 21, 201)
      for (const [c, k] of [[0, 1], [12, 0.93]]) {
        vu.fillStyle = '#0c0c0c'; vu.fillRect(c, 0, 9, 201)
        const h = Math.round(201 * Math.min(0.97, 0.25 + n * 0.72 * k))
        for (let y = 200; y > 200 - h; y--) { const q = (200 - y) / 200; vu.fillStyle = q > 0.93 ? '#e8402f' : q > 0.8 ? '#e3c53a' : '#37b34a'; vu.fillRect(c, y, 9, 1) }
      }
    }
  },
}
