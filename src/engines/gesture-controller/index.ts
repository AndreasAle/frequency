/** Pointer/wheel → abstract gesture callbacks. Knows nothing about the carousel. */
export interface GestureHandlers {
  enabled: () => boolean
  onDragStart: () => void
  onDrag: (dxPx: number) => void
  onDragEnd: (velocityPxPerSec: number) => void
  onTap: (target: HTMLElement, ev: PointerEvent) => void
  onWheel: (deltaPx: number) => void
}
const THRESHOLD = 6

export class GestureController {
  private id: number | null = null
  private sx = 0; private sy = 0; private lx = 0
  private dragging = false
  private samples: { t: number; x: number }[] = []
  constructor(private root: HTMLElement, private h: GestureHandlers) {
    root.addEventListener('pointerdown', this.down)
    root.addEventListener('pointermove', this.move)
    root.addEventListener('pointerup', this.up)
    root.addEventListener('pointercancel', this.cancel)
    root.addEventListener('wheel', this.wheel, { passive: false })
    root.addEventListener('click', this.click, true)
  }
  private suppressClick = false
  private down = (e: PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return
    if ((e.target as HTMLElement).closest('button,a,input,select,textarea')) return
    this.id = e.pointerId; this.sx = this.lx = e.clientX; this.sy = e.clientY; this.dragging = false
    this.samples = [{ t: performance.now(), x: e.clientX }]
  }
  private move = (e: PointerEvent) => {
    if (e.pointerId !== this.id) return
    if (!this.dragging) {
      const dx = e.clientX - this.sx, dy = e.clientY - this.sy
      if (Math.abs(dx) > THRESHOLD && Math.abs(dx) > Math.abs(dy) * 0.8 && this.h.enabled()) {
        this.dragging = true; this.root.setPointerCapture(e.pointerId); this.lx = e.clientX; this.h.onDragStart()
      } else return
    }
    this.h.onDrag(e.clientX - this.lx); this.lx = e.clientX
    const now = performance.now(); this.samples.push({ t: now, x: e.clientX })
    while (this.samples.length > 2 && now - this.samples[0].t > 100) this.samples.shift()
  }
  private up = (e: PointerEvent) => {
    if (e.pointerId !== this.id) return
    this.id = null
    if (this.dragging) {
      this.dragging = false; this.suppressClick = true; setTimeout(() => (this.suppressClick = false), 0)
      const a = this.samples[0], b = this.samples[this.samples.length - 1]
      const dt = (b.t - a.t) / 1000
      this.h.onDragEnd(dt > 0.008 && performance.now() - b.t < 80 ? (b.x - a.x) / dt : 0)
    } else this.h.onTap(e.target as HTMLElement, e)
  }
  private cancel = (e: PointerEvent) => {
    if (e.pointerId !== this.id) return
    this.id = null
    if (this.dragging) { this.dragging = false; this.h.onDragEnd(0) }
  }
  private click = (e: MouseEvent) => { if (this.suppressClick) { e.stopPropagation(); e.preventDefault() } }
  private wheel = (e: WheelEvent) => {
    if (!this.h.enabled()) return
    e.preventDefault()
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
    this.h.onWheel(-d)
  }
  destroy() {
    this.root.removeEventListener('pointerdown', this.down); this.root.removeEventListener('pointermove', this.move)
    this.root.removeEventListener('pointerup', this.up); this.root.removeEventListener('pointercancel', this.cancel)
    this.root.removeEventListener('wheel', this.wheel); this.root.removeEventListener('click', this.click, true)
  }
}
