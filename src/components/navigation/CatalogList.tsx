import { OUTFITS } from '../../data/outfits'
import { useStore } from '../../store/useStore'
import { formatMoney } from '../../utils/money'
import { priceLook } from '../../utils/pricing'
import { Dialog } from '../ui/Dialog'

/** Plain, semantic catalog: no dragging or animation required to shop. */
export function CatalogList() {
  const open = useStore(s => s.catalogOpen)
  const close = () => useStore.getState().toggle('catalogOpen', false)
  return (
    <Dialog open={open} onClose={close} label="Accessible catalog" side="center" width="min(720px,96vw)" z={420}>
      <div className="p-6">
        <div className="mono text-muted">Catalog — list view</div>
        <h2 className="cond text-[40px] mt-2 mb-4">Drop 001</h2>
        <ul className="list-none p-0 m-0 divide-y hairline border-y hairline">
          {OUTFITS.map(o => (
            <li key={o.id} className="py-3 flex items-center gap-3">
              <img src={o.products[0].image} alt="" className="w-12 h-12 bg-paper object-contain" />
              <div className="flex-1 min-w-0"><div className="font-semibold">{String(o.no).padStart(2, '0')} · {o.name}</div><div className="text-[12px] text-muted">{o.alt}</div></div>
              <div className="mono hidden sm:block">{formatMoney(priceLook(o).totalCents)}</div>
              <button className="outline-btn mono" onClick={() => { close(); useStore.getState().openDetail(o.id) }}>Shop</button>
            </li>
          ))}
        </ul>
      </div>
    </Dialog>
  )
}
