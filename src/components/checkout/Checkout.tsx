import { useState } from 'react'
import { useStore } from '../../store/useStore'
import { formatMoney } from '../../utils/money'
import { priceCart } from '../../utils/pricing'
import { Dialog } from '../ui/Dialog'

const FIELDS = [
  { k: 'name', label: 'Full name', auto: 'name' }, { k: 'email', label: 'Email', auto: 'email', type: 'email' },
  { k: 'address', label: 'Street address', auto: 'street-address' }, { k: 'city', label: 'City', auto: 'address-level2' },
  { k: 'postal', label: 'Postal code', auto: 'postal-code' }, { k: 'country', label: 'Country', auto: 'country-name' },
] as const
type K = typeof FIELDS[number]['k']

export const validate = (v: Record<K, string>): Partial<Record<K, string>> => {
  const e: Partial<Record<K, string>> = {}
  if (v.name.trim().length < 2) e.name = 'Enter your name'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) e.email = 'Enter a valid email'
  if (v.address.trim().length < 4) e.address = 'Enter a street address'
  if (v.city.trim().length < 2) e.city = 'Enter a city'
  if (v.postal.trim().length < 3) e.postal = 'Enter a postal code'
  if (v.country.trim().length < 2) e.country = 'Enter a country'
  return e
}

export function Checkout() {
  const open = useStore(s => s.checkoutOpen)
  const lines = useStore(s => s.lines)
  const order = useStore(s => s.order)
  const [v, setV] = useState<Record<K, string>>({ name: '', email: '', address: '', city: '', postal: '', country: '' })
  const [err, setErr] = useState<Partial<Record<K, string>>>({})
  const [busy, setBusy] = useState(false)
  const t = priceCart(order ? order.lines : lines)
  const close = () => { if (order) useStore.getState().clearOrder(); else useStore.getState().toggle('checkoutOpen', false) }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const er = validate(v); setErr(er)
    if (Object.keys(er).length || !t.count) return
    setBusy(true)
    setTimeout(() => { useStore.getState().placeOrder({ name: v.name, email: v.email, address: `${v.address}, ${v.postal} ${v.city}, ${v.country}` }); setBusy(false) }, 1100)
  }

  return (
    <Dialog open={open} onClose={close} label="Checkout" side="center" width="min(880px,96vw)" z={600}>
      {!order ? (
        <div className="grid md:grid-cols-[1.1fr_.9fr]">
          <form onSubmit={submit} noValidate className="p-6 md:p-8">
            <div className="mono bg-acid px-2 py-1 inline-block text-[10px]">Portfolio demo — no real payment, no card data</div>
            <h2 className="cond text-[40px] mt-3 mb-4">Checkout</h2>
            <div className="grid grid-cols-2 gap-3">
              {FIELDS.map(f => (
                <label key={f.k} className={`block ${f.k === 'address' || f.k === 'email' || f.k === 'name' ? 'col-span-2' : ''}`}>
                  <span className="mono text-muted text-[10px]">{f.label}</span>
                  <input autoComplete={f.auto} type={'type' in f ? f.type : 'text'} value={v[f.k]} onChange={e => setV({ ...v, [f.k]: e.target.value })}
                    aria-invalid={!!err[f.k]} aria-describedby={err[f.k] ? `e-${f.k}` : undefined}
                    className={`w-full h-10 px-2 bg-transparent border ${err[f.k] ? 'border-red-600' : 'border-graphite/40'} focus:border-graphite outline-none`} />
                  {err[f.k] && <span id={`e-${f.k}`} role="alert" className="mono text-red-700 text-[10px]">{err[f.k]}</span>}
                </label>
              ))}
            </div>
            <div className="mono text-muted text-[10px] mt-4">Payment: simulated. Pressing the button below only creates a demo order in this browser.</div>
            <button type="submit" disabled={busy || !t.count} className="w-full h-12 mt-3 bg-graphite text-canvas mono tracking-widest disabled:opacity-40">{busy ? 'Processing demo payment…' : `Pay ${formatMoney(t.totalCents)} (demo)`}</button>
          </form>
          <Summary t={t} />
        </div>
      ) : (
        <div className="p-6 md:p-10 grid md:grid-cols-2 gap-8">
          <div>
            <div className="mono bg-acid px-2 py-1 inline-block text-[10px]">Demo order confirmed</div>
            <h2 className="cond text-[56px] mt-3">Signal<br />received.</h2>
            <p className="mt-3 text-[14px] leading-relaxed">Thanks, {order.name.split(' ')[0]}. This was a portfolio demonstration — nothing was charged or shipped.</p>
            <button className="outline-btn mono mt-6" onClick={close} data-autofocus>Back to showroom</button>
          </div>
          <div className="receipt p-5 text-[12px] uppercase self-start">
            <div className="text-center"><div className="cond text-[28px]" style={{ fontFamily: 'var(--font-cond)' }}>FREQUENCY®</div><div className="text-muted text-[10px]">Digital receipt · Demo</div></div>
            <div className="dash mt-3 pt-2 flex justify-between"><span>Order</span><b>{order.id}</b></div>
            <div className="flex justify-between"><span>Date</span><span>{new Date(order.placedAt).toLocaleString('en-GB')}</span></div>
            <div className="flex justify-between"><span>To</span><span className="text-right normal-case max-w-[60%]">{order.email}</span></div>
            <div className="dash mt-2 pt-2 space-y-1">{t.lines.map(l => <div key={l.line.productId + l.line.size} className="flex justify-between gap-2"><span className="truncate">{l.line.qty}× {l.product.name} <span className="text-muted">({l.line.size})</span></span><span className="tabular-nums">{formatMoney(l.lineCents)}</span></div>)}</div>
            <div className="dash mt-2 pt-2 flex justify-between text-muted"><span>Subtotal</span><span className="tabular-nums">{formatMoney(t.subtotalCents)}</span></div>
            <div className="flex justify-between text-muted"><span>Full look discount</span><span className="tabular-nums">−{formatMoney(t.discountCents)}</span></div>
            <div className="flex justify-between text-[18px] mt-1"><b>Total</b><b className="tabular-nums">{formatMoney(t.totalCents)}</b></div>
          </div>
        </div>
      )}
    </Dialog>
  )
}

function Summary({ t }: { t: ReturnType<typeof priceCart> }) {
  return (
    <div className="p-6 md:p-8 bg-paper mono space-y-2">
      <div className="text-muted">Order summary</div>
      {t.lines.length === 0 && <div className="text-muted normal-case">Your bag is empty.</div>}
      {t.lines.map(l => <div key={l.line.productId + l.line.size} className="flex gap-2 items-center"><img src={l.product.image} alt="" className="w-10 h-10 bg-canvas object-contain" /><span className="flex-1 truncate">{l.line.qty}× {l.product.name} · {l.line.size}</span><span className="tabular-nums">{formatMoney(l.lineCents)}</span></div>)}
      <div className="dash pt-2 flex justify-between text-muted"><span>Subtotal</span><span>{formatMoney(t.subtotalCents)}</span></div>
      <div className="flex justify-between text-muted"><span>Full look −10%</span><span>−{formatMoney(t.discountCents)}</span></div>
      <div className="flex justify-between text-[18px]"><b>Total</b><b>{formatMoney(t.totalCents)}</b></div>
    </div>
  )
}
