import { COMPLETE_LOOK_DISCOUNT, OUTFIT_BY_ID, PRODUCT_BY_ID } from '../data/outfits'
import type { CartLine, CartTotals, Outfit, PricedLine } from '../types'

/** 10% off the required pieces of an outfit for every complete look (min qty over required products). Accessories are excluded. */
export function priceCart(lines: CartLine[]): CartTotals {
  const priced: PricedLine[] = []
  const qtyByProduct = new Map<string, number>()
  for (const line of lines) {
    const product = PRODUCT_BY_ID[line.productId]
    if (!product || line.qty < 1) continue
    priced.push({ line, product, outfit: OUTFIT_BY_ID[product.outfitId], lineCents: product.priceCents * line.qty })
    qtyByProduct.set(product.id, (qtyByProduct.get(product.id) ?? 0) + line.qty)
  }
  const subtotalCents = priced.reduce((s, l) => s + l.lineCents, 0)
  const outfitIds = [...new Set(priced.map(l => l.outfit.id))]
  const completeLooks = outfitIds.flatMap(id => {
    const required = OUTFIT_BY_ID[id].products.filter(pr => pr.required)
    const looks = Math.min(...required.map(pr => qtyByProduct.get(pr.id) ?? 0))
    if (!looks) return []
    const lookCents = required.reduce((s, pr) => s + pr.priceCents, 0)
    return [{ outfitId: id, looks, discountCents: Math.round(lookCents * looks * COMPLETE_LOOK_DISCOUNT) }]
  })
  const discountCents = completeLooks.reduce((s, c) => s + c.discountCents, 0)
  return { lines: priced, subtotalCents, discountCents, totalCents: subtotalCents - discountCents, completeLooks, count: priced.reduce((s, l) => s + l.line.qty, 0) }
}

/** Price of one complete look (required products) — derived from product data. */
export function priceLook(outfit: Outfit) {
  const subtotalCents = outfit.products.filter(p => p.required).reduce((s, p) => s + p.priceCents, 0)
  const discountCents = Math.round(subtotalCents * COMPLETE_LOOK_DISCOUNT)
  return { subtotalCents, discountCents, totalCents: subtotalCents - discountCents }
}

export function addToLines(lines: CartLine[], productId: string, size: string, qty = 1): CartLine[] {
  const i = lines.findIndex(l => l.productId === productId && l.size === size)
  if (i < 0) return [...lines, { productId, size, qty }]
  return lines.map((l, k) => (k === i ? { ...l, qty: l.qty + qty } : l))
}
