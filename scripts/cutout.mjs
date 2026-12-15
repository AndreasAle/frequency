// Usage: node scripts/cutout.mjs <in.png> <outId>
// Local ML background removal -> trims to subject, pads to 2:3, feet line at footY, writes public/assets/characters/<id>.webp
import { removeBackground } from '@imgly/background-removal-node'
import sharp from 'sharp'
import { readFileSync, writeFileSync } from 'node:fs'
const [, , inp, id] = process.argv
const FOOT = 0.965, W = 1600, H = 2400
const blob = await removeBackground(new Blob([readFileSync(inp)], { type: 'image/png' }), { model: process.env.MODEL || 'medium', output: { format: 'image/png' } })
const cut = Buffer.from(await blob.arrayBuffer())
const bbox = await sharp(cut).trim({ threshold: 10 }).toBuffer({ resolveWithObject: true })
const { width: bw, height: bh } = bbox.info
// fit subject into 2:3 box: subject height = 0.90*H (feet at FOOT*H), keep aspect
const th = Math.round(H * 0.90), tw = Math.round(bw * th / bh)
const subj = await sharp(bbox.data).resize({ height: th, width: Math.min(tw, W - 20), fit: 'inside' }).toBuffer({ resolveWithObject: true })
const left = Math.round((W - subj.info.width) / 2), top = Math.round(FOOT * H - subj.info.height)
const out = await sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
  .composite([{ input: subj.data, left, top }]).webp({ quality: 88, alphaQuality: 95 }).toBuffer()
writeFileSync(`public/assets/characters/${id}.webp`, out)
console.log(id, 'ok', bw, bh, '->', out.length, 'bytes')
