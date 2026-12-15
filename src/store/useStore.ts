import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { addToLines } from '../utils/pricing'
import { OUTFIT_BY_ID } from '../data/outfits'
import type { CartLine, Mode, Phase } from '../types'

export interface Order { id: string; placedAt: string; name: string; email: string; address: string; lines: CartLine[] }
type Info = null | 'about' | 'collection' | 'credits' | 'settings'

interface State {
  mode: Mode
  detailId: string | null
  activeIndex: number
  phase: Phase
  loaded: boolean
  indexOpen: boolean; bagOpen: boolean; checkoutOpen: boolean; catalogOpen: boolean; info: Info
  reducedMotion: boolean | null // null = follow OS
  sizes: Record<string, string>
  activeProduct: string | null; hoverProduct: string | null
  lines: CartLine[]
  order: Order | null
  lastBagAdd: number
  setMode: (m: Mode) => void
  openDetail: (id: string, product?: string) => void
  closeDetail: () => void
  setActiveIndex: (i: number) => void
  setPhase: (p: Phase) => void
  setLoaded: () => void
  toggle: (k: 'indexOpen' | 'bagOpen' | 'checkoutOpen' | 'catalogOpen', v?: boolean) => void
  setInfo: (i: Info) => void
  setReduced: (v: boolean | null) => void
  setSize: (productId: string, size: string) => void
  setActiveProduct: (id: string | null) => void
  setHoverProduct: (id: string | null) => void
  addProduct: (productId: string, size: string) => void
  addLook: (outfitId: string) => boolean
  setQty: (productId: string, size: string, qty: number) => void
  remove: (productId: string, size: string) => void
  placeOrder: (o: Omit<Order, 'id' | 'placedAt' | 'lines'>) => void
  clearOrder: () => void
}

export const useStore = create<State>()(persist((set, get) => ({
  mode: 'space', detailId: null, activeIndex: 0, phase: 'INTRO', loaded: false,
  indexOpen: false, bagOpen: false, checkoutOpen: false, catalogOpen: false, info: null,
  reducedMotion: null, sizes: {}, activeProduct: null, hoverProduct: null, lines: [], order: null, lastBagAdd: 0,
  setMode: mode => set({ mode }),
  openDetail: (id, product) => set({ detailId: id, activeProduct: product ?? null, indexOpen: false }),
  closeDetail: () => set({ detailId: null, activeProduct: null, hoverProduct: null }),
  setActiveIndex: activeIndex => set({ activeIndex }),
  setPhase: phase => { const s = get(); set({ phase: s.checkoutOpen ? 'CHECKOUT' : s.bagOpen ? 'BAG_OPEN' : s.indexOpen ? 'INDEX_OPEN' : phase }) },
  setLoaded: () => set({ loaded: true }),
  toggle: (k, v) => set(s => ({ [k]: v ?? !s[k] }) as Partial<State>),
  setInfo: info => set({ info }),
  setReduced: reducedMotion => set({ reducedMotion }),
  setSize: (id, size) => set(s => ({ sizes: { ...s.sizes, [id]: size } })),
  setActiveProduct: activeProduct => set({ activeProduct }),
  setHoverProduct: hoverProduct => set({ hoverProduct }),
  addProduct: (productId, size) => set(s => ({ lines: addToLines(s.lines, productId, size), lastBagAdd: Date.now() })),
  addLook: outfitId => {
    const s = get(); const req = OUTFIT_BY_ID[outfitId].products.filter(p => p.required)
    if (req.some(p => !s.sizes[p.id])) return false
    let lines = s.lines; for (const p of req) lines = addToLines(lines, p.id, s.sizes[p.id])
    set({ lines, lastBagAdd: Date.now() }); return true
  },
  setQty: (productId, size, qty) => set(s => ({ lines: s.lines.map(l => (l.productId === productId && l.size === size ? { ...l, qty } : l)).filter(l => l.qty > 0) })),
  remove: (productId, size) => set(s => ({ lines: s.lines.filter(l => !(l.productId === productId && l.size === size)) })),
  placeOrder: o => set(s => ({ order: { ...o, id: 'FQ-' + Math.random().toString(36).slice(2, 8).toUpperCase(), placedAt: new Date().toISOString(), lines: s.lines }, lines: [] })),
  clearOrder: () => set({ order: null, checkoutOpen: false }),
}), { name: 'frequency-cart-v1', partialize: s => ({ lines: s.lines, reducedMotion: s.reducedMotion, sizes: s.sizes }) }))

export const prefersReduced = (override: boolean | null) =>
  override ?? (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)
