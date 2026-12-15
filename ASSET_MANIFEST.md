# ASSET MANIFEST

**Status (updated):** all 9 character photographs exist as `public/assets/characters/<id>.webp` (1600×2400, transparent, AI-generated
via Canva `generate-image`, cut out locally). The 29 product images in `public/assets/products/*.webp` are **AI-generated product-only photos**
(Canva `generate-image` with the model photo as image reference, exported 1200×1200, cut out locally with `scripts/cutout-product.mjs`).
They match each model's garment in colour and general cut but are not pixel-identical. Idle motion loops do not exist.
The vector placeholders were removed; `npm run assets:placeholders` can recreate them.

Remaining upgrade path: replace the AI product photos with real studio shots, and/or reshoot characters in one session. (`scripts/crop-products.mjs` is the legacy crop approach, no longer used.)

## How to drop real assets in
Put the files at the exact paths below. The loader prefers `.webp` and falls back to the `.svg` placeholder automatically
(`npm run assets:check` reports status). If your photos' feet line is not at 96.5 % of image height, edit `footY` in
`src/data/outfits.ts`; hotspot positions are normalised (0–1) per product in the same file.

## Character masters — `public/assets/characters/<id>.webp`
Spec: transparent WebP, 1600×2400 (2:3), ≥2K master recommended, consistent padding, feet contact line at ≈96.5 % height.
Shared prompt base: Photorealistic full-body fashion campaign photograph of an adult fictional model, elevated camera looking down, 24mm wide-angle lens, slight natural perspective distortion, soft diffused studio light from upper left, seamless light grey studio floor, soft contact shadow, entire body visible head to shoes with padding, shoes visible, no cropping, no text, no logos, no watermark.

| File | Outfit prompt (append to base) |
|---|---|
| `bassline.webp` | 01 BASSLINE: black technical zip jacket, black wide-leg cargo trousers, chunky dark sneakers, silver over-ear headphones, confident grounded posture |
| `overdrive.webp` | 02 OVERDRIVE: orange racing jacket, washed black jeans, motorsport-inspired sneakers, energetic forward-leaning posture |
| `echo.webp` | 03 ECHO: burgundy oversized leather jacket, dark relaxed trousers, retro sneakers, expressive independent attitude |
| `blue-noise.webp` | 04 BLUE NOISE: cobalt blue varsity jacket, white layered shirt, oversized washed denim, blue and white sneakers |
| `lowpass.webp` | 05 LOWPASS: oversized cream knitted sweater, relaxed brown trousers, neutral footwear, calm understated posture |
| `distortion.webp` | 06 DISTORTION: metallic silver bomber jacket, washed charcoal jeans, mesh runners, large black headphones, experimental styling |
| `acid.webp` | 07 ACID: acid lime oversized hoodie, charcoal technical cargo trousers, black chunky sneakers, playful energetic posture |
| `waveshift.webp` | 08 WAVESHIFT: light blue washed denim jacket, white shirt, parachute trousers, white trainers, relaxed futuristic styling |
| `afterhours.webp` | 09 AFTERHOURS: oversized dark brown hoodie, beige wide-leg trousers, suede sneakers, minimal earth-tone styling |

Optional: `public/assets/motion/<id>.webm` — 3–5 s seamless idle loop (breathing, small weight shift) from the same still; not wired in yet.

## Product masters — `public/assets/products/<id>-<top|bottom|shoes|headphones>.webp`
Spec: transparent WebP 1200×1200, centred product photo (ghost-mannequin/flat-lay), must match the garment worn in the character master
(colour, material, stitching, zipper, pockets, silhouette). Use the character photo as an image reference. Currently referenced as `.svg` in
`src/data/outfits.ts` — change the extension when the real files exist.

- **bassline-top / -bottom / -shoes** / **-headphones** — from BASSLINE: black technical zip jacket, black wide-leg cargo trousers, chunky dark sneakers, silver over-ear headphones, confident grounded posture
- **overdrive-top / -bottom / -shoes** — from OVERDRIVE: orange racing jacket, washed black jeans, motorsport-inspired sneakers, energetic forward-leaning posture
- **echo-top / -bottom / -shoes** — from ECHO: burgundy oversized leather jacket, dark relaxed trousers, retro sneakers, expressive independent attitude
- **blue-noise-top / -bottom / -shoes** — from BLUE NOISE: cobalt blue varsity jacket, white layered shirt, oversized washed denim, blue and white sneakers
- **lowpass-top / -bottom / -shoes** — from LOWPASS: oversized cream knitted sweater, relaxed brown trousers, neutral footwear, calm understated posture
- **distortion-top / -bottom / -shoes** / **-headphones** — from DISTORTION: metallic silver bomber jacket, washed charcoal jeans, mesh runners, large black headphones, experimental styling
- **acid-top / -bottom / -shoes** — from ACID: acid lime oversized hoodie, charcoal technical cargo trousers, black chunky sneakers, playful energetic posture
- **waveshift-top / -bottom / -shoes** — from WAVESHIFT: light blue washed denim jacket, white shirt, parachute trousers, white trainers, relaxed futuristic styling
- **afterhours-top / -bottom / -shoes** — from AFTERHOURS: oversized dark brown hoodie, beige wide-leg trousers, suede sneakers, minimal earth-tone styling
