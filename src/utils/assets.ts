import { OUTFITS } from '../data/outfits'

/** Resolved character image per outfit. Prefers the photographic .webp, falls back to the dev placeholder. */
export const resolved: Record<string, { src: string; placeholder: boolean }> = {}

function load(src: string): Promise<boolean> {
  return new Promise(res => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(true); i.onerror = () => res(false); i.src = src })
}

export async function preloadAssets(onProgress: (p: number) => void): Promise<void> {
  let done = 0
  await Promise.all(OUTFITS.map(async o => {
    if (await load(o.image)) resolved[o.id] = { src: o.image, placeholder: false }
    else { await load(o.placeholder); resolved[o.id] = { src: o.placeholder, placeholder: true } }
    onProgress(++done / OUTFITS.length)
  }))
  // product thumbnails: warm cache without blocking
  OUTFITS.flatMap(o => o.products).forEach(p => { const i = new Image(); i.src = p.image })
}
export const usingPlaceholders = () => Object.values(resolved).some(r => r.placeholder)
