import { useEffect, useState } from 'react'
import { ArrowUpRight, ShoppingBag, ArrowLeft, X } from 'lucide-react'
import { COLLECTION, OUTFITS } from '../../data/outfits'
import { useStore } from '../../store/useStore'
import { priceCart } from '../../utils/pricing'
import { formatMoneyShort } from '../../utils/money'
import { usingPlaceholders } from '../../utils/assets'

const pad = (n: number) => String(n).padStart(2, '0')

function Clock() {
  const [t, setT] = useState(() => new Date())
  useEffect(() => { const i = setInterval(() => setT(new Date()), 1000); return () => clearInterval(i) }, [])
  return <span className="mono tabular-nums">{t.toLocaleTimeString('en-GB')} <span className="text-muted">LOCAL</span></span>
}
function Signal() {
  return (
    <span className="inline-flex items-end gap-[2px] h-3" aria-hidden>
      {[0, 1, 2, 3].map(i => <i key={i} className="w-[2px] bg-graphite origin-bottom" style={{ height: 12, animation: `sig 1.${i + 2}s ease-in-out ${i * 0.15}s infinite alternate` }} />)}
      <style>{`@keyframes sig{from{transform:scaleY(.25)}to{transform:scaleY(1)}}`}</style>
    </span>
  )
}

export function Bag({ className = '' }: { className?: string }) {
  const lines = useStore(s => s.lines)
  const bump = useStore(s => s.lastBagAdd)
  const count = priceCart(lines).count
  return (
    <button className={`outline-btn flex items-center gap-2 ${className}`} onClick={() => useStore.getState().toggle('bagOpen', true)} aria-label={`Shopping bag, ${count} items`} data-cursor="OPEN">
      <ShoppingBag size={14} strokeWidth={1.5} />
      <span key={bump} className={`mono tabular-nums ${bump ? 'bump' : ''}`}>{pad(count)}</span>
    </button>
  )
}

export function Hud() {
  const mode = useStore(s => s.mode)
  const detailId = useStore(s => s.detailId)
  const idx = useStore(s => s.activeIndex)
  const phase = useStore(s => s.phase)
  const loaded = useStore(s => s.loaded)
  const lines = useStore(s => s.lines)
  const detail = OUTFITS.find(o => o.id === detailId)
  const cur = OUTFITS[idx]
  const browse = !detail
  const spaceOnly = browse && mode === 'space'
  const total = priceCart(lines).totalCents
  const hide = (v: boolean) => ({ opacity: v ? 1 : 0, visibility: (v ? 'visible' : 'hidden') as 'visible' | 'hidden', pointerEvents: (v ? 'auto' : 'none') as 'auto' | 'none', transition: v ? 'opacity .4s .3s, visibility 0s' : 'opacity .3s, visibility 0s .3s' })
  const ph = usingPlaceholders()

  return (
    <div className="fixed inset-0 z-[100] pointer-events-none select-none" style={{ opacity: loaded ? 1 : 0, transition: 'opacity .8s' }}>
      <div className="pointer-events-auto"><div className="absolute inset-x-0 top-0 safe-t px-4 md:px-6 grid grid-cols-[1fr_auto_1fr] items-start pt-3">
        <div className="hidden md:flex items-center gap-3 pt-1"><Clock /><Signal /></div>
        <div className="md:hidden pt-1"><Signal /></div>
        <div className="text-center">
          <h1 className="cond text-[26px] md:text-[30px] leading-none tracking-tight">FREQUENCY<sup className="text-[.45em] align-top">®</sup></h1>
          <div className="mono text-muted mt-1 hidden md:block">{COLLECTION.tagline}</div>
        </div>
        <div className="flex items-center justify-end gap-3">
          <span className="mono hidden md:inline text-muted">{COLLECTION.drop}</span>
          <Bag />
        </div>
      </div></div>

      {/* detail title */}
      <div className="absolute left-4 md:left-6 top-[68px] md:top-[78px]" style={hide(!!detail)}>
        {detail && <div className="pointer-events-auto flex flex-col gap-3 items-start">
          <button className="outline-btn flex items-center gap-2" onClick={() => useStore.getState().closeDetail()} data-cursor="CLOSE" aria-label="Back to showroom">
            <ArrowLeft size={13} strokeWidth={1.5} /><span className="mono">{mode === 'grid' ? 'Grid' : 'Space'}</span>
          </button>
          <div className="pointer-events-none">
            <div className="cond text-[64px] md:text-[84px] xl:text-[120px] text-graphite/90" style={{ lineHeight: .8 }}>{pad(detail.no)}</div>
            <div className="cond text-[26px] md:text-[34px] xl:text-[44px] mt-2">{detail.name}</div>
            <p className="mono text-muted mt-2 max-w-[260px] hidden xl:block normal-case tracking-normal leading-relaxed text-[11px]">{detail.description}</p>
          </div>
        </div>}
      </div>
      {detail && <button className="md:hidden absolute right-4 top-[64px] pointer-events-auto outline-btn" onClick={() => useStore.getState().closeDetail()} aria-label="Close outfit"><X size={14} /></button>}

      {/* left INDEX */}
      <div className="absolute left-4 md:left-6 top-[62px] md:top-1/2 md:-translate-y-1/2" style={hide(browse)}>
        <button className="outline-btn mono flex items-center gap-2" onClick={() => useStore.getState().toggle('indexOpen', true)} aria-haspopup="dialog" data-cursor="OPEN">
          <span className="inline-block w-3 h-px bg-current shadow-[0_4px_0_currentColor,0_-4px_0_currentColor]" /> Index
        </button>
      </div>
      {/* right VIEW */}
      <div className="absolute right-4 md:right-6 top-[62px] md:top-1/2 md:-translate-y-1/2 flex md:flex-col items-center md:items-end gap-1.5" style={hide(browse)} role="group" aria-label="View">
        <span className="mono text-muted hidden md:block mb-1">View</span>
        {(['space', 'grid'] as const).map(m => (
          <button key={m} className="outline-btn mono" aria-pressed={mode === m} disabled={phase === 'INTRO'} onClick={() => useStore.getState().setMode(m)}>{m}</button>
        ))}
        <button className="outline-btn mono hidden md:block mt-2 !border-dashed" onClick={() => useStore.getState().toggle('catalogOpen', true)}>List</button>
      </div>

      {/* bottom left */}
      <div className="absolute left-4 md:left-6 bottom-[104px] md:bottom-6" style={hide(spaceOnly)} aria-live="polite">
        <div className="cond text-[44px] md:text-[84px]" style={{ lineHeight: .8 }}>{pad(cur.no)}</div>
        <div className="flex items-center gap-3 mt-2"><span className="cond text-[18px] md:text-[22px]">{cur.name}</span></div>
        <div className="flex items-center gap-2 mt-2"><div className="h-px w-16 md:w-24 bg-line relative"><i className="absolute left-0 top-[-1px] h-[3px] bg-graphite transition-[width] duration-500" style={{ width: `${((idx + 1) / OUTFITS.length) * 100}%` }} /></div><span className="mono text-muted">{pad(idx + 1)} / {pad(OUTFITS.length)}</span></div>
      </div>

      {/* bottom chips */}
      <div className="absolute left-0 right-0 bottom-[22px] md:bottom-6 flex justify-center px-3" style={hide(spaceOnly)}>
        <ul className="flex gap-1.5 md:gap-2 max-w-full overflow-x-auto no-scrollbar list-none m-0 p-0">
          {cur.products.filter(p => p.required).map(p => (
            <li key={p.id}>
              <button className="group flex items-center gap-2 bg-canvas/80 backdrop-blur-[2px] border hairline hover:border-graphite hover:scale-[1.04] transition-all p-1 pr-2 md:pr-3 text-left" onClick={() => useStore.getState().openDetail(cur.id, p.id)} data-cursor="VIEW">
                <img src={p.image} alt="" className="w-9 h-9 md:w-11 md:h-11 bg-paper object-contain" />
                <span className="leading-tight"><span className="mono block max-w-[78px] md:max-w-[120px] truncate text-[10px]">{p.name}</span><span className="mono text-muted text-[10px]">{formatMoneyShort(p.priceCents)}</span></span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {/* bottom right */}
      <div className="absolute right-4 md:right-6 bottom-[104px] md:bottom-6 flex flex-col items-end gap-2" style={hide(spaceOnly)}>
        <span className="mono text-muted hidden md:block">Shop the look</span>
        <button className="w-14 h-14 md:w-[72px] md:h-[72px] rounded-full bg-acid border border-graphite grid place-items-center hover:bg-graphite hover:text-acid transition-colors active:scale-95" aria-label={`Shop the look: ${cur.name}`} onClick={() => useStore.getState().openDetail(cur.id)} data-cursor="SHOP">
          <ArrowUpRight size={24} strokeWidth={1.5} />
        </button>
      </div>
      <div className="absolute right-1.5 bottom-24 hidden md:block mono text-muted/70 [writing-mode:vertical-rl] text-[9px]" style={hide(browse)}>Designed &amp; Developed by Andreas</div>
      {ph && browse && <div className="absolute left-1/2 -translate-x-1/2 top-[108px] md:top-[68px] mono text-[9px] bg-acid/80 px-2 py-0.5 whitespace-nowrap">Dev placeholder art<span className="hidden md:inline"> — real photos pending · see ASSET_MANIFEST.md</span></div>}
      <span className="sr-only">Bag total {formatMoneyShort(total)}</span>
    </div>
  )
}
