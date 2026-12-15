const BASE = import.meta.env.BASE_URL
import type { Outfit, Product } from '../types'

const SIZES_APPAREL = ['XS', 'S', 'M', 'L', 'XL']
const SIZES_SHOES = ['39', '40', '41', '42', '43', '44']
const SIZES_ONE = ['ONE SIZE']

const HS = { top: { x: 0.5, y: 0.34 }, bottom: { x: 0.5, y: 0.62 }, shoes: { x: 0.5, y: 0.93 }, head: { x: 0.5, y: 0.13 } }

/** Hotspot anchors measured on the final photographs (normalised to the image box). */
type Kind = 'top' | 'bottom' | 'shoes' | 'headphones'
const HOT: Record<string, Record<Kind, { x: number; y: number }>> = {
  bassline: { top: { x: 0.5, y: 0.44 }, bottom: { x: 0.5, y: 0.76 }, shoes: { x: 0.5, y: 0.92 }, headphones: { x: 0.5, y: 0.16 } },
  overdrive: { top: { x: 0.5, y: 0.38 }, bottom: { x: 0.47, y: 0.67 }, shoes: { x: 0.45, y: 0.92 }, headphones: { x: 0.5, y: 0.1 } },
  echo: { top: { x: 0.5, y: 0.42 }, bottom: { x: 0.48, y: 0.71 }, shoes: { x: 0.48, y: 0.89 }, headphones: { x: 0.5, y: 0.1 } },
  'blue-noise': { top: { x: 0.55, y: 0.38 }, bottom: { x: 0.47, y: 0.73 }, shoes: { x: 0.43, y: 0.9 }, headphones: { x: 0.5, y: 0.1 } },
  lowpass: { top: { x: 0.5, y: 0.49 }, bottom: { x: 0.47, y: 0.76 }, shoes: { x: 0.43, y: 0.92 }, headphones: { x: 0.5, y: 0.1 } },
  distortion: { top: { x: 0.5, y: 0.38 }, bottom: { x: 0.5, y: 0.73 }, shoes: { x: 0.5, y: 0.92 }, headphones: { x: 0.5, y: 0.13 } },
  acid: { top: { x: 0.55, y: 0.42 }, bottom: { x: 0.5, y: 0.67 }, shoes: { x: 0.45, y: 0.91 }, headphones: { x: 0.5, y: 0.1 } },
  waveshift: { top: { x: 0.5, y: 0.44 }, bottom: { x: 0.47, y: 0.76 }, shoes: { x: 0.47, y: 0.93 }, headphones: { x: 0.5, y: 0.1 } },
  afterhours: { top: { x: 0.5, y: 0.45 }, bottom: { x: 0.5, y: 0.78 }, shoes: { x: 0.5, y: 0.93 }, headphones: { x: 0.5, y: 0.1 } },
}

function p(outfitId: string, i: number, kind: 'top' | 'bottom' | 'shoes' | 'headphones', name: string, category: Product['category'], priceCents: number, required = true): Product {
  return {
    id: `${outfitId}-${kind}`, outfitId, index: i, name, category, priceCents, required,
    sizes: kind === 'shoes' ? SIZES_SHOES : kind === 'headphones' ? SIZES_ONE : SIZES_APPAREL,
    image: `${BASE}assets/products/${outfitId}-${kind}.webp`,
    hotspot: HOT[outfitId]?.[kind] ?? (kind === 'headphones' ? HS.head : HS[kind]),
  }
}

function outfit(no: number, id: string, name: string, accent: string, description: string, alt: string, items: Product[]): Outfit {
  return {
    id, no, name, accent, description, alt, products: items,
    image: `${BASE}assets/characters/${id}.webp`, placeholder: `${BASE}assets/characters/${id}.svg`,
    footY: 0.965, aspect: 2 / 3,
  }
}

export const OUTFITS: Outfit[] = [
  outfit(1, 'bassline', 'BASSLINE', '#1b1b1d', 'Low-end authority. A technical black shell over wide cargo, built to carry sub-bass through the city.', 'Model in a black technical jacket, wide black cargo trousers, chunky dark sneakers and silver over-ear headphones.', [
    p('bassline', 1, 'top', 'Sub Shell Jacket', 'Outerwear', 21800), p('bassline', 2, 'bottom', 'Low-End Cargo', 'Bottoms', 13800),
    p('bassline', 3, 'shoes', 'Dub Runner', 'Footwear', 14800), p('bassline', 4, 'headphones', 'Chrome Cans', 'Accessory', 9900, false)]),
  outfit(2, 'overdrive', 'OVERDRIVE', '#e8641c', 'Pushed past the red line. Racing orange, washed black denim, motorsport rubber.', 'Model leaning forward in an orange racing jacket, washed black jeans and motorsport sneakers.', [
    p('overdrive', 1, 'top', 'Redline Racing Jacket', 'Outerwear', 19800), p('overdrive', 2, 'bottom', 'Washed Black Denim', 'Bottoms', 12800), p('overdrive', 3, 'shoes', 'Pit Lane Sneaker', 'Footwear', 15800)]),
  outfit(3, 'echo', 'ECHO', '#6b1f2b', 'A burgundy leather jacket that repeats itself in every reflection.', 'Model in an oversized burgundy leather jacket, dark relaxed trousers and retro sneakers.', [
    p('echo', 1, 'top', 'Reverb Leather Jacket', 'Outerwear', 34800), p('echo', 2, 'bottom', 'Decay Relaxed Trouser', 'Bottoms', 14800), p('echo', 3, 'shoes', 'Tape Delay Trainer', 'Footwear', 12800)]),
  outfit(4, 'blue-noise', 'BLUE NOISE', '#2447b8', 'Cobalt varsity, layered white shirt and washed denim — all signal, no filter.', 'Model in a cobalt varsity jacket over a white layered shirt with oversized washed denim and blue-white sneakers.', [
    p('blue-noise', 1, 'top', 'Static Varsity Jacket', 'Outerwear', 24800), p('blue-noise', 2, 'bottom', 'Wide Wash Denim', 'Bottoms', 13200), p('blue-noise', 3, 'shoes', 'Signal Court Shoe', 'Footwear', 11800)]),
  outfit(5, 'lowpass', 'LOWPASS', '#e6d9bd', 'Everything above 200 Hz removed. A cream knit and a calm brown trouser.', 'Model in an oversized cream knitted sweater, relaxed brown trousers and neutral footwear.', [
    p('lowpass', 1, 'top', 'Cutoff Knit Sweater', 'Top', 16800), p('lowpass', 2, 'bottom', 'Soft Slope Trouser', 'Bottoms', 11800), p('lowpass', 3, 'shoes', 'Quiet Step Loafer', 'Footwear', 10800)]),
  outfit(6, 'distortion', 'DISTORTION', '#a9aeb5', 'Clipped on purpose. Metallic bomber, charcoal wash, mesh runners, big black cans.', 'Model in a metallic silver bomber jacket, washed charcoal jeans, mesh runners and large black headphones.', [
    p('distortion', 1, 'top', 'Metallic Bomber', 'Outerwear', 16400), p('distortion', 2, 'bottom', 'Charcoal Denim', 'Bottoms', 11800), p('distortion', 3, 'shoes', 'Mesh Runners', 'Footwear', 12600), p('distortion', 4, 'headphones', 'Clip Cans', 'Accessory', 10900, false)]),
  outfit(7, 'acid', 'ACID', '#d5ff3f', 'Resonance turned up. A lime hoodie over charcoal technical cargo.', 'Model in an oversized acid lime hoodie, charcoal technical cargo trousers and black chunky sneakers.', [
    p('acid', 1, 'top', 'Resonance Hoodie', 'Top', 14800), p('acid', 2, 'bottom', 'Squelch Tech Cargo', 'Bottoms', 13600), p('acid', 3, 'shoes', 'Bassline Chunk', 'Footwear', 14200)]),
  outfit(8, 'waveshift', 'WAVESHIFT', '#9fc3e6', 'Light-wash denim and parachute trousers that move like a slow sine.', 'Model in a light blue washed denim jacket, white shirt, parachute trousers and white trainers.', [
    p('waveshift', 1, 'top', 'Sine Denim Jacket', 'Outerwear', 15800), p('waveshift', 2, 'bottom', 'Parachute Trouser', 'Bottoms', 12400), p('waveshift', 3, 'shoes', 'Phase Trainer', 'Footwear', 11400)]),
  outfit(9, 'afterhours', 'AFTERHOURS', '#4a3027', 'Last set of the night. A heavy brown hoodie, beige wide leg, suede underfoot.', 'Model in an oversized dark brown hoodie, beige wide-leg trousers and suede sneakers.', [
    p('afterhours', 1, 'top', 'Last Call Hoodie', 'Top', 15400), p('afterhours', 2, 'bottom', 'Wide Leg Chino', 'Bottoms', 12200), p('afterhours', 3, 'shoes', 'Suede Closer', 'Footwear', 12800)]),
]

export const OUTFIT_BY_ID: Record<string, Outfit> = Object.fromEntries(OUTFITS.map(o => [o.id, o]))
export const PRODUCT_BY_ID: Record<string, Product> = Object.fromEntries(OUTFITS.flatMap(o => o.products).map(pr => [pr.id, pr]))
export const COMPLETE_LOOK_DISCOUNT = 0.1
export const COLLECTION = { brand: 'FREQUENCY', tagline: 'Wear Your Sound.', drop: 'DROP 001', name: 'Human Frequencies' }
