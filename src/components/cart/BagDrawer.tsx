import { Minus, Plus, Trash2 } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { formatMoney } from '../../utils/money'
import { priceCart } from '../../utils/pricing'
import { Dialog } from '../ui/Dialog'

export function BagDrawer() {
  const open = useStore(s => s.bagOpen)
  const lines = useStore(s => s.lines)
  const t = priceCart(lines)
  const close = () => { useStore.getState().toggle('bagOpen', false); useStore.getState().setPhase(useStore.getState().detailId ? 'OUTFIT_DETAIL' : useStore.getState().mode === 'grid' ? 'GRID_IDLE' : 'SPACE_IDLE') }
  return (
    <Dialog open={open} onClose={close} label="Shopping bag" side="right" width="min(460px,100vw)" z={500}>
      <div className="px-6 pt-6 pb-3 border-b hairline"><div className="mono text-muted">Bag</div><div className="cond text-[40px] mt-2">{t.count} {t.count === 1 ? 'item' : 'items'}</div></div>
      <div className="flex-1 overflow-y-auto">
        {t.lines.length === 0 && <p className="p-6 mono text-muted">Your bag is empty. Wear your sound.</p>}
        <ul className="list-none p-0 m-0">
          {t.lines.map(({ line, product, outfit }) => (
            <li key={line.productId + line.size} className="flex gap-3 px-6 py-3 border-b hairline items-center">
              <img src={product.image} alt="" className="w-16 h-16 bg-paper object-contain" />
              <div className="flex-1 min-w-0">
                <div className="mono truncate font-semibold">{product.name}</div>
                <div className="mono text-muted text-[10px]">{String(outfit.no).padStart(2, '0')} {outfit.name} · Size {line.size}</div>
                <div className="flex items-center gap-1 mt-2">
                  <button className="outline-btn !p-1" aria-label={`Decrease quantity of ${product.name}`} onClick={() => useStore.getState().setQty(line.productId, line.size, line.qty - 1)}><Minus size={11} /></button>
                  <span className="mono w-6 text-center tabular-nums" aria-live="polite">{line.qty}</span>
                  <button className="outline-btn !p-1" aria-label={`Increase quantity of ${product.name}`} onClick={() => useStore.getState().setQty(line.productId, line.size, line.qty + 1)}><Plus size={11} /></button>
                  <button className="ml-2 text-muted hover:text-graphite" aria-label={`Remove ${product.name}`} onClick={() => useStore.getState().remove(line.productId, line.size)}><Trash2 size={13} /></button>
                </div>
              </div>
              <div className="mono tabular-nums">{formatMoney(product.priceCents)}</div>
            </li>
          ))}
        </ul>
      </div>
      <div className="px-6 py-4 border-t hairline mono space-y-1 safe-b">
        <div className="flex justify-between text-muted"><span>Subtotal</span><span className="tabular-nums">{formatMoney(t.subtotalCents)}</span></div>
        {t.completeLooks.map(c => <div key={c.outfitId} className="flex justify-between text-muted"><span>Full look −10% ({c.outfitId}{c.looks > 1 ? ` ×${c.looks}` : ''})</span><span className="tabular-nums">−{formatMoney(c.discountCents)}</span></div>)}
        <div className="flex justify-between items-baseline pt-2"><span className="text-[18px]" style={{ fontFamily: 'var(--font-sans)' }}>Total</span><span className="text-[28px] font-medium tabular-nums" style={{ fontFamily: 'var(--font-sans)' }}>{formatMoney(t.totalCents)}</span></div>
        <button disabled={!t.count} className="w-full h-12 mt-3 bg-graphite text-canvas tracking-widest disabled:opacity-30 hover:bg-black active:scale-[.99] transition" onClick={() => { useStore.getState().toggle('bagOpen', false); useStore.getState().toggle('checkoutOpen', true) }} data-autofocus>Checkout (demo)</button>
      </div>
    </Dialog>
  )
}
