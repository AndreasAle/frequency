// Usage: node scripts/cutout-product.mjs <dir with <id>.png> <id> [<id>...]
// Local ML background removal -> trim, fit into a square 800px canvas, write public/assets/products/<id>.webp
import { removeBackground } from '@imgly/background-removal-node'
import sharp from 'sharp'
import { readFileSync, writeFileSync } from 'node:fs'
const [, , dir, ...ids] = process.argv
const S = 800, FIT = 0.9
for (const id of ids) {
  const blob = await removeBackground(new Blob([readFileSync(`${dir}/${id}.png`)], { type: 'image/png' }), { model: 'medium', output: { format: 'image/png' } })
  const cut = Buffer.from(await blob.arrayBuffer())
  const t = await sharp(cut).trim({ threshold: 10 }).toBuffer({ resolveWithObject: true })
  const subj = await sharp(t.data).resize({ width: Math.round(S * FIT), height: Math.round(S * FIT), fit: 'inside' }).toBuffer({ resolveWithObject: true })
  const left = Math.round((S - subj.info.width) / 2), top = Math.round((S - subj.info.height) / 2)
  const out = await sharp({ create: { width: S, height: S, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: subj.data, left, top }]).webp({ quality: 88, alphaQuality: 95 }).toBuffer()
  writeFileSync(`public/assets/products/${id}.webp`, out)
  console.log(id, 'ok', out.length)
}
