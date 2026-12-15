export type Mode = 'space' | 'grid'
export type Phase =
  | 'INTRO' | 'SPACE_IDLE' | 'SPACE_DRAGGING' | 'SPACE_SETTLING' | 'TRANSITION_TO_GRID' | 'GRID_IDLE'
  | 'TRANSITION_TO_SPACE' | 'OUTFIT_OPENING' | 'OUTFIT_DETAIL' | 'OUTFIT_CLOSING' | 'INDEX_OPEN' | 'BAG_OPEN' | 'CHECKOUT'

export interface Point { x: number; y: number }
export interface Product {
  id: string
  outfitId: string
  index: number // 1-based hotspot number
  name: string
  category: 'Outerwear' | 'Top' | 'Bottoms' | 'Footwear' | 'Accessory'
  priceCents: number
  sizes: string[]
  required: boolean // part of the complete look
  image: string
  hotspot: Point // normalised 0..1 relative to the character image box
}
export interface Outfit {
  id: string
  no: number
  name: string
  description: string
  alt: string
  image: string // final photographic asset (webp)
  placeholder: string // dev placeholder (svg)
  accent: string
  footY: number // normalised Y (0..1) of the feet contact line inside the image box
  aspect: number // width / height of image box
  products: Product[]
}
export interface CartLine { productId: string; size: string; qty: number }
export interface PricedLine { line: CartLine; product: Product; outfit: Outfit; lineCents: number }
export interface CartTotals {
  lines: PricedLine[]
  subtotalCents: number
  discountCents: number
  totalCents: number
  completeLooks: { outfitId: string; looks: number; discountCents: number }[]
  count: number
}
