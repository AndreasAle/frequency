// Derives product thumbnails from the final character photos so garments match exactly.
// Usage: node scripts/crop-products.mjs
import sharp from 'sharp'
import { mkdirSync } from 'node:fs'
const ids = ['bassline','overdrive','echo','blue-noise','lowpass','distortion','acid','waveshift','afterhours']
// garment hem line (normalised y) measured per photo, so the top/bottom crops split cleanly
const HEM = { bassline: 0.63, overdrive: 0.55, echo: 0.64, 'blue-noise': 0.63, lowpass: 0.71, distortion: 0.59, acid: 0.56, waveshift: 0.67, afterhours: 0.59 }
const boxes = id => ({ top: [0.08, 0.27, 0.92, HEM[id]], bottom: [0.15, HEM[id] + 0.015, 0.85, 0.9], shoes: [0.12, 0.86, 0.88, 0.975], headphones: [0.25, 0.05, 0.75, 0.25] })
mkdirSync('public/assets/products', { recursive: true })
for (const id of ids) {
  const src = sharp(`public/assets/characters/${id}.webp`)
  const { width: W, height: H } = await src.metadata()
  for (const [kind, [x0, y0, x1, y1]] of Object.entries(boxes(id))) {
    if (kind === 'headphones' && !['bassline', 'distortion'].includes(id)) continue
    const raw = await sharp(`public/assets/characters/${id}.webp`).extract({ left: Math.round(x0 * W), top: Math.round(y0 * H), width: Math.round((x1 - x0) * W), height: Math.round((y1 - y0) * H) }).toBuffer()
    const crop = await sharp(raw).trim({ threshold: 5 }).toBuffer()
    const SZ = 600
    const fit = await sharp(crop).resize(SZ - 40, SZ - 40, { fit: 'inside' }).toBuffer()
    await sharp({ create: { width: SZ, height: SZ, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: fit, gravity: 'center' }]).webp({ quality: 86 }).toFile(`public/assets/products/${id}-${kind}.webp`)
  }
}
console.log('product crops written')
