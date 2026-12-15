import { describe, expect, it } from 'vitest'
import { addToLines, priceCart, priceLook } from './pricing'
import { OUTFIT_BY_ID } from '../data/outfits'
import { formatMoney } from './money'

describe('pricing', () => {
  it('formats integer cents', () => { expect(formatMoney(36720)).toBe('$367.20') })
  it('no discount for a partial look', () => {
    const t = priceCart([{ productId: 'distortion-top', size: 'M', qty: 1 }, { productId: 'distortion-bottom', size: 'M', qty: 1 }])
    expect(t.discountCents).toBe(0); expect(t.totalCents).toBe(16400 + 11800)
  })
  it('10% off a complete look, accessories excluded', () => {
    const lines = ['top', 'bottom', 'shoes', 'headphones'].map(k => ({ productId: `distortion-${k}`, size: 'M', qty: 1 }))
    const t = priceCart(lines)
    expect(t.subtotalCents).toBe(16400 + 11800 + 12600 + 10900)
    expect(t.discountCents).toBe(Math.round((16400 + 11800 + 12600) * 0.1))
    expect(priceLook(OUTFIT_BY_ID.distortion).totalCents).toBe(40800 - 4080)
  })
  it('counts complete looks across sizes and quantities', () => {
    let l = addToLines([], 'acid-top', 'M'); l = addToLines(l, 'acid-top', 'L'); l = addToLines(l, 'acid-bottom', 'M', 2); l = addToLines(l, 'acid-shoes', '42', 2)
    const t = priceCart(l)
    expect(t.completeLooks[0].looks).toBe(2)
    expect(t.discountCents).toBe(Math.round(42600 * 2 * 0.1))
  })
  it('merges identical product+size lines', () => {
    expect(addToLines(addToLines([], 'acid-top', 'M'), 'acid-top', 'M')).toEqual([{ productId: 'acid-top', size: 'M', qty: 2 }])
  })
})
