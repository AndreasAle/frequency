// DEVELOPMENT PLACEHOLDERS ONLY. Generates flat vector stand-ins for the photographic assets
// listed in ASSET_MANIFEST.md. Real photographs (same filenames, .webp) replace these.
import { writeFileSync, mkdirSync } from 'node:fs'
const O = [
  ['bassline', '#1b1b1d', '#222224', '#2c2c2e', '#c9ccd1', '#c68e6a', '#1a1410'],
  ['overdrive', '#e8641c', '#26262a', '#d9dde2', null, '#e0b08a', '#3a2412'],
  ['echo', '#6b1f2b', '#2b2326', '#8a4b3a', null, '#8a5a3c', '#120c08'],
  ['blue-noise', '#2447b8', '#7e9fc7', '#e9eef5', null, '#6a4430', '#0f0a08'],
  ['lowpass', '#e6d9bd', '#7a5a3c', '#c2b49a', null, '#d9a984', '#4a3626'],
  ['distortion', '#a9aeb5', '#3b3f45', '#8e949a', '#161616', '#b98363', '#0d0d0d'],
  ['acid', '#d5ff3f', '#34383d', '#18181a', null, '#9a6a4a', '#1a120c'],
  ['waveshift', '#9fc3e6', '#b9d3ee', '#f3f3f1', null, '#e3b995', '#3b2a1e'],
  ['afterhours', '#4a3027', '#cdb68a', '#a58a63', null, '#c18a62', '#1a120d'],
]
const shade = (hex, f) => '#' + hex.slice(1).match(/../g).map(h => Math.max(0, Math.min(255, Math.round(parseInt(h, 16) * f))).toString(16).padStart(2, '0')).join('')
mkdirSync('public/assets/characters', { recursive: true }); mkdirSync('public/assets/products', { recursive: true })
for (const [id, jk, tr, sh, hp, skin, hair] of O) {
  const hpSvg = hp ? `<path d="M130 100 a70 62 0 0 1 140 0" fill="none" stroke="${hp}" stroke-width="12" stroke-linecap="round"/><ellipse cx="128" cy="108" rx="17" ry="26" fill="${hp}"/><ellipse cx="272" cy="108" rx="17" ry="26" fill="${hp}"/>` : ''
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600">
<path d="M135 530 L120 560 Q116 584 150 584 L190 584 Q204 572 196 540 L192 330 L150 330Z" fill="${sh}" stroke="#0003"/>
<path d="M265 530 L280 560 Q284 584 250 584 L210 584 Q196 572 204 540 L208 330 L250 330Z" fill="${sh}" stroke="#0003"/>
<path d="M118 330 L150 330 L200 360 L250 330 L282 330 L292 420 L262 548 L212 548 L200 430 L188 548 L138 548 L108 420Z" fill="${tr}"/>
<path d="M200 360 L200 548" stroke="#0003" stroke-width="2"/>
<path d="M92 160 Q40 190 58 330 L92 338 L112 230Z" fill="${shade(jk, .92)}"/><path d="M308 160 Q360 190 342 330 L308 338 L288 230Z" fill="${shade(jk, .92)}"/>
<circle cx="70" cy="346" r="16" fill="${skin}"/><circle cx="330" cy="346" r="16" fill="${skin}"/>
<path d="M92 150 Q200 120 308 150 L318 340 Q200 372 82 340Z" fill="${jk}"/>
<path d="M200 140 L200 352" stroke="${shade(jk, .6)}" stroke-width="3"/>
<path d="M120 270 h50 v40 h-50z M230 270 h50 v40 h-50z" fill="${shade(jk, .86)}"/>
<rect x="176" y="118" width="48" height="36" rx="16" fill="${skin}"/>
<ellipse cx="200" cy="90" rx="48" ry="56" fill="${skin}"/>
<path d="M152 84 Q154 36 200 34 Q248 36 248 84 Q232 56 200 56 Q168 56 152 84Z" fill="${hair}"/>
${hpSvg}
<rect x="176" y="86" width="22" height="9" rx="4" fill="#1117"/><rect x="204" y="86" width="22" height="9" rx="4" fill="#1117"/>
<text x="200" y="598" font-family="monospace" font-size="9" text-anchor="middle" fill="#0008">DEV PLACEHOLDER · ${id}</text></svg>`
  writeFileSync(`public/assets/characters/${id}.svg`, svg)
  const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${body}</svg>`
  writeFileSync(`public/assets/products/${id}-top.svg`, wrap(`<path d="M30 60 L70 40 Q100 56 130 40 L170 60 L180 130 L150 136 L148 100 L146 170 L54 170 L52 100 L50 136 L20 130Z" fill="${jk}"/><path d="M100 54 V170" stroke="${shade(jk, .6)}" stroke-width="3"/>`))
  writeFileSync(`public/assets/products/${id}-bottom.svg`, wrap(`<path d="M58 24 H142 L158 180 H112 L100 80 L88 180 H42Z" fill="${tr}"/><path d="M100 24 V80" stroke="#0003" stroke-width="2"/>`))
  writeFileSync(`public/assets/products/${id}-shoes.svg`, wrap(`<path d="M20 120 Q20 90 50 88 L84 96 Q96 120 130 122 L182 130 Q186 154 168 156 H30 Q18 150 20 120Z" fill="${sh}"/><path d="M20 150 H182" stroke="#0004" stroke-width="5"/>`))
  if (hp) writeFileSync(`public/assets/products/${id}-headphones.svg`, wrap(`<path d="M44 110 a56 62 0 0 1 112 0" fill="none" stroke="${hp}" stroke-width="12" stroke-linecap="round"/><ellipse cx="42" cy="122" rx="20" ry="32" fill="${hp}"/><ellipse cx="158" cy="122" rx="20" ry="32" fill="${hp}"/>`))
}
console.log('placeholders written')
