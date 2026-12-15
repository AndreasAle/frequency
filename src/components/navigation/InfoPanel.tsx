import { COLLECTION, OUTFITS } from '../../data/outfits'
import { prefersReduced, useStore } from '../../store/useStore'
import { usingPlaceholders } from '../../utils/assets'
import { Dialog } from '../ui/Dialog'
import { priceLook } from '../../utils/pricing'
import { formatMoney } from '../../utils/money'

export function InfoPanel() {
  const info = useStore(s => s.info)
  const reduced = useStore(s => s.reducedMotion)
  const close = () => useStore.getState().setInfo(null)
  const eff = prefersReduced(reduced)
  return (
    <Dialog open={!!info} onClose={close} label={info ?? 'Info'} side="center" width="min(560px,94vw)" z={450}>
      <div className="p-6 md:p-8">
        {info === 'about' && <>
          <div className="mono text-muted">About</div>
          <h2 className="cond text-[44px] mt-2">FREQUENCY®<br />{COLLECTION.tagline}</h2>
          <p className="mt-4 text-[15px] leading-relaxed">Every outfit in {COLLECTION.drop} — {COLLECTION.name} is tuned to a different frequency: a sound, a personality, a corner of music culture. Nine looks, three pieces each. Wear the whole signal or one note at a time.</p>
          <p className="mt-3 mono text-muted normal-case tracking-normal text-[11px] leading-relaxed">FREQUENCY is a fictional brand. This site is a front-end portfolio demonstration; no real orders or payments are processed.</p>
        </>}
        {info === 'collection' && <>
          <div className="mono text-muted">Collection</div>
          <h2 className="cond text-[44px] mt-2">{COLLECTION.drop}</h2>
          <ul className="list-none p-0 mt-4 divide-y hairline border-y hairline">
            {OUTFITS.map(o => <li key={o.id} className="py-2 flex justify-between mono"><span>{String(o.no).padStart(2, '0')} {o.name}</span><span>{formatMoney(priceLook(o).totalCents)}</span></li>)}
          </ul>
          <p className="mono text-muted mt-3 normal-case tracking-normal text-[11px]">Complete-look prices include the 10% full look discount.</p>
        </>}
        {info === 'credits' && <>
          <div className="mono text-muted">Credits</div>
          <h2 className="cond text-[44px] mt-2">Designed &amp;<br />Developed by Andreas.</h2>
          <p className="mt-4 text-[14px] leading-relaxed">Built with React, TypeScript, Vite, Tailwind CSS, GSAP and Zustand. All brand, product and character names are original and fictional.</p>
          {usingPlaceholders() && <p className="mt-3 mono normal-case tracking-normal text-[11px] bg-acid/70 p-2">Imagery currently uses development placeholder illustrations. Photographic campaign assets are specified in ASSET_MANIFEST.md.</p>}
        </>}
        {info === 'settings' && <>
          <div className="mono text-muted">Sound &amp; Motion</div>
          <h2 className="cond text-[44px] mt-2">Motion</h2>
          <p className="mt-3 text-[14px]">Reduce motion replaces spring physics and large transitions with near-instant changes. Currently <b>{eff ? 'on' : 'off'}</b>{reduced === null ? ' (following your system setting)' : ''}.</p>
          <div className="flex gap-2 mt-4" role="group" aria-label="Reduced motion">
            <button className="outline-btn mono" aria-pressed={reduced === null} onClick={() => useStore.getState().setReduced(null)}>System</button>
            <button className="outline-btn mono" aria-pressed={reduced === true} onClick={() => useStore.getState().setReduced(true)}>Reduce</button>
            <button className="outline-btn mono" aria-pressed={reduced === false} onClick={() => useStore.getState().setReduced(false)}>Full</button>
          </div>
          <p className="mt-4 mono text-muted normal-case tracking-normal text-[11px]">There is no audio in this build; the sound toggle is intentionally omitted.</p>
        </>}
      </div>
    </Dialog>
  )
}
