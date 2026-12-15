import { existsSync } from 'node:fs'
const ids = ['bassline','overdrive','echo','blue-noise','lowpass','distortion','acid','waveshift','afterhours']
let real = 0
for (const id of ids) { const ok = existsSync(`public/assets/characters/${id}.webp`); real += ok ? 1 : 0; console.log(ok ? 'REAL       ' : 'PLACEHOLDER', id) }
console.log(`${real}/9 photographic character assets present`)
