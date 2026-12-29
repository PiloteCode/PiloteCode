// Charge une scène et expose window.seek(t) au script de rendu.
const name = new URL(location.href).searchParams.get('scene')
const { default: scene } = await import(`/scenes/${name}.js`)

/** Icônes en ligne : ic('lucide', 'server') ou ic('simple', 'rust', '#dea584'). */
const cache = new Map()
export async function icon(set, id, color) {
  const key = `${set}/${id}`
  if (!cache.has(key)) cache.set(key, await fetch(`/${set}/${id}.svg`).then((r) => (r.ok ? r.text() : Promise.reject(new Error(`icône absente : ${key}`)))))
  let svg = cache.get(key).replace(/<!--[\s\S]*?-->/g, '').replace(/<title>.*?<\/title>/, '').replace(/<svg[^>]*>/, (m) => m.replace(/\s(width|height)="[^"]*"/g, ''))
  if (set === 'simple') svg = svg.replace('<svg', `<svg fill="${color ?? 'currentColor'}"`)
  else if (color) svg = svg.replaceAll('currentColor', color)
  return svg
}
export const img = (file) => `<img src="/img/${file}" alt="">`

const root = document.getElementById('s')
Object.assign(root.style, { position: 'relative', width: `${scene.w}px`, height: `${scene.h}px`, overflow: 'hidden' })
root.innerHTML = await scene.html({ icon, img })
const frame = await scene.play(root)
await document.fonts.load('700 20px Geist')
await document.fonts.load('500 12px "Geist Mono"')
await document.fonts.ready
await Promise.all([...document.images].map((i) => i.decode().catch(() => {})))
// cs : durée d'une image en centièmes de seconde (5 = 20 images par seconde), l'unité du format GIF.
window.info = { cs: 5, scale: 2, colors: 255, lossy: 30, ...Object.fromEntries(Object.entries(scene).filter(([, v]) => typeof v !== 'function')) }
window.seek = (t) => {
  frame(t)
  return new Promise((r) => requestAnimationFrame(() => r()))
}
frame(0)
window.ready = true
