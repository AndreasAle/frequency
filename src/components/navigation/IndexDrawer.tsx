import { OUTFITS } from '../../data/outfits'
import { getStage } from '../../engines/stageRef'
import { useStore } from '../../store/useStore'
import { formatMoneyShort } from '../../utils/money'
import { priceLook } from '../../utils/pricing'
import { Dialog } from '../ui/Dialog'

export function IndexDrawer() {
  const open = useStore(s => s.indexOpen)
  const idx = useStore(s => s.activeIndex)
  const close = () => { useStore.getState().toggle('indexOpen', false); getStage()?.setHover(-1) }
  const pick = (i: number) => {
    const s = useStore.getState()
    s.toggle('indexOpen', false); getStage()?.setHover(-1)
    if (s.detailId) s.openDetail(OUTFITS[i].id); else getStage()?.goTo(i)
  }
  const info = (k: 'about' | 'collection' | 'credits' | 'settings') => { useStore.getState().toggle('indexOpen', false); useStore.getState().setInfo(k) }
  return (
    <Dialog open={open} onClose={close} label="Outfit index" side="left" width="min(420px,92vw)" z={400}>
      <div className="px-6 pt-6 pb-4 border-b hairline">
        <div className="mono text-muted">Index</div>
        <div className="cond text-[40px] mt-2">Human<br />Frequencies</div>
      </div>
      <ol className="list-none m-0 p-0 flex-1">
        {OUTFITS.map((o, i) => (
          <li key={o.id}>
            <button className={`w-full grid grid-cols-[44px_1fr_auto] items-baseline gap-2 px-6 py-3 border-b hairline text-left transition-colors hover:bg-acid focus-visible:bg-acid ${idx === i ? 'bg-paper' : ''}`}
              onClick={() => pick(i)} onMouseEnter={() => getStage()?.setHover(i)} onFocus={() => getStage()?.setHover(i)} onMouseLeave={() => getStage()?.setHover(-1)} aria-current={idx === i}>
              <span className="mono text-muted">{String(o.no).padStart(2, '0')}</span>
              <span><span className="cond text-[24px] block" style={{ lineHeight: 1 }}>{o.name}</span><span className="mono text-muted text-[10px]">{o.products.length} products</span></span>
              <span className="mono text-[11px]">{formatMoneyShort(priceLook(o).totalCents)}</span>
            </button>
          </li>
        ))}
      </ol>
      <nav className="px-6 py-4 flex flex-wrap gap-2" aria-label="Secondary">
        {(['about', 'collection', 'credits', 'settings'] as const).map(k => <button key={k} className="outline-btn mono" onClick={() => info(k)}>{k === 'settings' ? 'Motion' : k}</button>)}
        <button className="outline-btn mono !border-dashed" onClick={() => { useStore.getState().toggle('indexOpen', false); useStore.getState().toggle('catalogOpen', true) }}>Accessible list</button>
      </nav>
    </Dialog>
  )
}
