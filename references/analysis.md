# Reference analysis

**Source:** `ScreenRecording_12-15-2026 03-21-27_1.MP4` — 15.87 s, 1126×2436, ~51 fps.
Frames extracted every 0.5 s with AVFoundation (`AVAssetImageGenerator`, no ffmpeg on this machine) → `references/frames/f0000–f0031.jpg`.

## What the recording really is
It is a **phone screen-recording of an Instagram Reel** (author overlay, "Opus 5.5 + Higgsfield" caption, like/comment rail).
The Reel itself films a laptop and then a phone showing the reference site. So the site is visible only at low resolution, partly
motion-blurred, and partly occluded by UI chrome. I could **not** measure exact pixel layouts from the video.
Detail beyond the video was taken from the written brief and the six attached still photographs/diagram sheet.

## Observed scenes (video, approximate)
| t (s) | Observation |
|---|---|
| 0–2 | Laptop: light studio canvas, 7–9 small colourful models in a cluster, centre model largest; tiny corner labels |
| 2–5 | Laptop: receipt-style white panel, "TOTAL $300.60", barcode, black full-width CTA button |
| 5–8 | Camera pans; laptop shows models again (spatial view) |
| 8–11 | Phone in hand: mobile site, models in a row at bottom third, left model large/cropped, bottom pill controls |
| 11–14 | Laptop: models *motion-blurred* mid-transition (≈ spatial → grid / carousel move) |
| 14–16 | Caption "Comment 'Build'…" overlay |

## Observed vs assumed
**Observed:** light seamless background; centre model larger and sharper; smaller neighbours; receipt panel with monospace totals
and barcode; mobile layout with bottom controls; motion blur mid-transition.
**From the brief/stills (assumed, not verified in video):** 3×3 grid end state, numbered hotspots, left outfit index,
~700–1100 ms space→grid, spring/inertia carousel, overhead wide-angle photography (stills 1, 3 show elevated camera; 2, 4–6 are eye-level and were only used for styling mood).

## Implementation targets (estimates, my own)
- Camera: elevated ~35° down, 24 mm equivalent. Models stand on one virtual floor ellipse; floor Y compresses with depth.
- Layout (desktop 1440×900): centre model ≈ 74 % of viewport height; ±1 neighbours ≈ 76 % of that scale; ±2 ≈ 41 %; back ≈ 30 % + defocus 1.5–3.5 px.
- Mobile 390×844: centre ≈ 58 % of height; neighbours partially cropped at the edges.
- Durations: carousel settle ≈ 600–900 ms (spring); SPACE↔GRID 950 ms; detail open 900 ms; receipt rows stagger 70 ms.
- Interface: header (time/signal · wordmark · collection/bag), left INDEX, right vertical VIEW, bottom-left index/name/progress, bottom-centre 3 product chips, bottom-right SHOP THE LOOK circle.
