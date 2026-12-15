import { useStore } from '../../store/useStore'
import { formatMoney } from '../../utils/money'
import type { Outfit } from '../../types'

/**
 * Numbered hotspots. Positioned with normalised image coordinates as % of the model element, so they
 * stay glued to the garment through scaling, resizing and layout transitions (the element itself is
 * scaled by the engine; --inv counter-scales the dot).
 */
export function Hotspots({ outfit }: { outfit: Outfit }) {
  const active = useStore(s => s.activeProduct)
  const hover = useStore(s => s.hoverProduct)
  const phase = useStore(s => s.phase)
  const visible = phase === 'OUTFIT_DETAIL'
  const set = useStore.getState
  const open = outfit.products.find(p => p.id === active)
  return (
    <div style={{ opacity: visible ? 1 : 0, transition: 'opacity .35s', pointerEvents: visible ? 'auto' : 'none' }}>
      {outfit.products.map(p => (
        <button
          key={p.id} className={`hotspot ${active === p.id || hover === p.id ? 'on' : ''}`}
          style={{ left: `${p.hotspot.x * 100}%`, top: `${p.hotspot.y * 100}%` }}
          aria-label={`Product ${p.index}: ${p.name}, ${formatMoney(p.priceCents)}`} aria-pressed={active === p.id}
          onClick={e => { e.stopPropagation(); set().setActiveProduct(active === p.id ? null : p.id) }}
          onMouseEnter={() => set().setHoverProduct(p.id)} onMouseLeave={() => set().setHoverProduct(null)}
          onFocus={() => set().setHoverProduct(p.id)} onBlur={() => set().setHoverProduct(null)}
        >{String(p.index).padStart(2, '0')}</button>
      ))}
      {open && (
        <div className="absolute z-10 bg-canvas border border-graphite p-2 flex gap-2 items-center"
          style={{ left: `${open.hotspot.x * 100}%`, top: `${open.hotspot.y * 100}%`, transform: 'translate(24px,-50%) scale(var(--inv))', transformOrigin: '0 50%', width: 210 }}>
          <img src={open.image} alt="" width={44} height={44} className="bg-paper" />
          <div className="min-w-0"><div className="mono truncate">{open.name}</div><div className="mono text-muted">{formatMoney(open.priceCents)}</div></div>
        </div>
      )}
    </div>
  )
}
