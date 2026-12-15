# FREQUENCY® — Wear Your Sound.
**DROP 001 — Human Frequencies.** An interactive spatial fashion showroom (portfolio project). *Designed & Developed by Andreas.*

> **Asset status.** All nine character photographs are in place (AI-generated, 1600×2400 transparent WebP). Product images are
> **AI-generated product-only photos** made from those photographs as references (see *Asset methodology*). No motion loops. Details and caveats below.

## Run
```bash
npm install
npm run dev          # http://127.0.0.1:5173
npm run build && npm run preview
npm test             # Vitest (pricing + spatial maths)
npm run test:e2e     # Playwright, uses your installed Google Chrome (no browser download)
```

## Concept & design system
Underground music-inspired streetwear; nine outfits = nine "frequencies". Light seamless studio (`#F2F0E9`), paper `#E8E5DC`, graphite `#191919`, acid lime `#D5FF3F` only for active state; system Swiss sans + condensed headlines + mono labels (no webfonts bundled), SVG grain overlay, thin dividers, no cards around models.

## Architecture (`src/`)
| Area | Role |
|---|---|
| `engines/spatial-layout` | Pure maths: ring pose, grid pose, detail pose, blending, hotspot→stage mapping |
| `engines/gesture-controller` | Pointer/wheel → abstract gestures (drag threshold, velocity sampling, click suppression) |
| `engines/motion-controller` | `Stage`: single authoritative state `{pos, g, d}`, spring physics, GSAP tweens, imperative render |
| `store/useStore.ts` | Zustand: UI state, phase enum, persisted cart |
| `data/outfits.ts` | Typed outfit/product/hotspot data (single source) |
| `utils/pricing.ts` | Integer-cent pricing and complete-look discount |
| `components/*` | Showroom, HUD, hotspots, receipt, index, bag, checkout, dialog, cursor |

### Spatial carousel
Continuous position `pos`; per model `rel = wrap(i − pos)`, angle `θ = 0.75·rel`, depth `t = (cosθ+1)/2`.
`x = sin θ · Rx`, floor Y rises with distance, `scale = 0.3 + 0.7·t³`, blur grows after |rel| > 0.9, z-index from `cos θ`. No scale jumps (tested for continuity).
### Gestures & physics
Drag maps px → carousel units; release projects landing by velocity, then a damped spring (k=110, ζ≈0.9) settles on an integer. Wheel/trackpad nudges `pos` and snaps after 110 ms idle. Arrow keys step; taps on non-centre models glide there, centre/grid taps open detail. Drags never select (click suppressed). Index is circular.
### SPACE ↔ GRID ↔ DETAIL
All nine models are persistent DOM nodes. Two scalars animate with GSAP — `g` (grid blend, 0.95 s) and `d` (detail blend, 0.95 s) — and every frame each model's pose is `mix(mix(space, grid, g), detail, d)`. That is the shared-element transition (equivalent to GSAP Flip, but with no DOM re-parenting, interruptible mid-flight). Closing detail restores the previous mode; `pos` is retained.
### Depth of field
Per-model CSS `blur()` on the image only (never on UI), updated only when the rounded value changes. Floor shadows scale/fade with depth.
### Hotspots
Normalised image coordinates rendered as % inside the model element, so they follow its transform exactly; `--inv` counter-scales the dot. Hover/click are synchronised with the receipt row.
### Shopping
Integer cents. 10 % off the *required* pieces of an outfit per complete look (`min qty` of required products); accessories excluded. Full-look add requires a size for each required piece. Cart persists in `localStorage`. Checkout is a clearly marked demo: validation, simulated payment (no card fields), digital receipt.
### Accessibility / responsive / motion
Dialogs trap focus, close on Esc, restore focus; keyboard carousel; semantic "List" catalog as non-spatial alternative; reduced-motion (system or manual in Index → Motion) removes springs/long tweens. Separate mobile layout (header row, bottom-sheet receipt, safe-area padding).

## Test results (actual, last run)
| Check | Result |
|---|---|
| `tsc -b` (strict, noUnused*) | pass |
| `vitest run` | 12/12 pass |
| `playwright test` (Chrome) | 11/11 pass: keyboard + circular index, mouse drag, rapid input, grid, detail, hotspot↔row, size validation, discount maths in bag, persistence after reload, checkout validation + confirmation, index drawer + mode restoration, reduced motion + catalog, no console errors, no horizontal overflow at 375/390/430/768/1280/1920, touch swipe |
| `vite build` | pass — JS 353 kB (115 kB gzip), CSS 31 kB |

Screenshots: `references/screens/`. Reference analysis: `references/analysis.md`.

## Asset methodology
1. **Generation:** nine fictional adult models generated with Canva's `generate-image` (prompt base in `ASSET_MANIFEST.md`: elevated camera, 24 mm look, plain studio background). Echo (03), Acid (07) and Afterhours (09) were regenerated because the first takes were cropped at the thighs or had a painted background.
2. **Full resolution:** Canva only returns small previews to the tool, so each photo was placed on a Canva page and exported as 1600×2400 PNG (this creates one design per photo in the author's Canva account).
3. **Cut-out:** local ML matting (`scripts/cutout.mjs`, `@imgly/background-removal-node`), then normalised so the feet line sits at 96.5 % of the image height → transparent WebP (`public/assets/characters/`).
4. **Products:** each product was generated with Canva `generate-image` using the model's photo as image reference ("only the garment, ghost-mannequin/flat view, plain background"), exported at 1200×1200 and cut out locally (`scripts/cutout-product.mjs`) into 800×800 transparent WebP. Colour and cut are close to what the model wears but not identical, since it is a re-generation. Canva multi-page exports often returned ad layouts or wrong images, so those were redone one image per design (this leaves many extra designs in the author's Canva account).
5. **Hotspots:** anchor points were read off the final photos and live in `src/data/outfits.ts` (`HOT`).

## Known limitations / not done (honest list)
- **Photo realism review is visual only** (screenshots in `references/screens/`): the nine images share an elevated, wide-angle look but are *not* one real shoot — pose, lens and light vary slightly, shadows are synthetic (CSS), and AI-generated anatomy (hands, garment details) was not retouched. Only the first take of Bassline/Overdrive/Blue Noise/Lowpass/Distortion/Waveshift was used.
- Product images are AI re-generations (point 4), not photographs of real garments; no real products exist.
- ESLint is **not set up**; static checking is TypeScript strict only.
- **FPS / Lighthouse not measured** — no numbers are claimed. Rendering is transform/opacity + per-image blur, `will-change: transform` only on models, ticker pauses idle frames.
- Real-finger touch not tested on hardware; the touch test drives Chrome CDP touch events. Safari/Firefox untested.
- No idle video loops, no audio, no QR code (no functional purpose), webfonts not bundled.
- The reference video is a low-resolution phone recording of a Reel; layouts follow the written brief where the video was unreadable (see analysis).
- Receipt totals on the detail panel show the complete-look price from product data; individual adds go through the bag's pricing.
