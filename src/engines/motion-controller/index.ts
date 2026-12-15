import gsap from 'gsap'
import { GestureController } from '../gesture-controller'
import { detailPose, elementHeight, gridLabelPos, gridPose, mixPose, mod, spatialPose, wrapRel, type Pose, type Viewport } from '../spatial-layout'
import type { Outfit, Phase } from '../../types'

export interface StageCallbacks {
  onIndex: (i: number) => void
  onPhase: (p: Phase) => void
  onTapModel: (i: number, isCentre: boolean) => void
}
export interface StageElements { root: HTMLElement; models: HTMLElement[]; imgs: HTMLElement[]; labels: HTMLElement[] }

const PX_PER_UNIT_DESKTOP = 0.2 // one outfit step = 20 % of viewport width of drag
const SPRING_K = 110
const SPRING_C = 2 * Math.sqrt(SPRING_K) * 0.9

/**
 * Single authoritative carousel + layout-blend state, rendered imperatively (no React re-render per frame).
 *   pos  – continuous carousel position (unbounded; circular index = mod(round(pos), n))
 *   g    – 0 = SPACE ring, 1 = GRID           (blends via mixPose)
 *   d    – 0 = browsing,  1 = OUTFIT DETAIL   (selected → detail pose, others pushed away)
 *   intro – entrance stagger
 */
export class Stage {
  pos = 0; vel = 0; target: number | null = null
  anim = { g: 0, d: 0, intro: 0 }
  vp: Viewport = { w: 1, h: 1, mobile: false }
  detailIdx = -1
  hoverIdx = -1
  reduced = false
  enabled = false // set after preload
  private hover: number[]
  private dragging = false
  private wheelTimer: ReturnType<typeof setTimeout> | undefined
  private lastIdx = -1
  private dirty = true
  private ro: ResizeObserver
  private gesture: GestureController
  private lastBlur: number[]
  private visHandler = () => { if (!document.hidden) this.dirty = true }

  constructor(private el: StageElements, private outfits: Outfit[], private cb: StageCallbacks) {
    this.hover = outfits.map(() => 0)
    this.lastBlur = outfits.map(() => -1)
    this.ro = new ResizeObserver(() => this.measure())
    this.ro.observe(el.root)
    this.measure()
    this.gesture = new GestureController(el.root, {
      enabled: () => this.enabled && this.anim.d < 0.01 && this.anim.g < 0.01,
      onDragStart: () => { this.dragging = true; this.target = null; this.vel = 0; this.cb.onPhase('SPACE_DRAGGING') },
      onDrag: dx => { this.pos -= dx / (this.vp.w * PX_PER_UNIT_DESKTOP * (this.vp.mobile ? 1.5 : 1)); this.vel = 0; this.dirty = true },
      onDragEnd: v => { this.dragging = false; this.release(-v / (this.vp.w * PX_PER_UNIT_DESKTOP * (this.vp.mobile ? 1.5 : 1))) },
      onTap: (t, e) => this.tap(t, e),
      onWheel: d => {
        if (this.anim.d > 0.01) return
        this.target = null; this.vel = 0
        this.pos -= d / (this.vp.w * 0.5); this.dirty = true
        clearTimeout(this.wheelTimer); this.wheelTimer = setTimeout(() => this.release(0), 110)
      },
    })
    gsap.ticker.add(this.tick)
    document.addEventListener('visibilitychange', this.visHandler)
  }

  /* ---------- public API ---------- */
  get index() { return mod(Math.round(this.pos), this.outfits.length) }
  setReduced(r: boolean) { this.reduced = r }
  private dur(s: number) { return this.reduced ? 0.01 : s }

  start() {
    this.enabled = true
    this.cb.onPhase('INTRO')
    gsap.fromTo(this.anim, { intro: 0 }, { intro: 1, duration: this.dur(1.6), ease: 'power2.out', onUpdate: () => (this.dirty = true), onComplete: () => this.cb.onPhase('SPACE_IDLE') })
  }
  goTo(idx: number) {
    const n = this.outfits.length
    this.target = this.pos + wrapRel(idx, this.pos, n)
    this.cb.onPhase('SPACE_SETTLING'); this.dirty = true
  }
  step(dir: number) {
    if (this.anim.d > 0.01) return
    this.target = Math.round(this.target ?? this.pos) + dir
    this.cb.onPhase('SPACE_SETTLING'); this.dirty = true
  }
  setHover(i: number) { this.hoverIdx = i; this.dirty = true }
  setMode(mode: 'space' | 'grid') {
    const toGrid = mode === 'grid'
    this.target = null; this.vel = 0
    this.pos = Math.round(this.pos)
    this.cb.onPhase(toGrid ? 'TRANSITION_TO_GRID' : 'TRANSITION_TO_SPACE')
    gsap.to(this.anim, { g: toGrid ? 1 : 0, duration: this.dur(0.95), ease: 'power3.inOut', overwrite: 'auto', onUpdate: () => (this.dirty = true), onComplete: () => this.cb.onPhase(toGrid ? 'GRID_IDLE' : 'SPACE_IDLE') })
  }
  openDetail(idx: number) {
    this.detailIdx = idx
    this.pos = idx + Math.round((this.pos - idx) / this.outfits.length) * this.outfits.length
    this.target = null; this.vel = 0
    this.cb.onPhase('OUTFIT_OPENING')
    gsap.to(this.anim, { d: 1, duration: this.dur(0.95), ease: 'expo.inOut', overwrite: 'auto', onUpdate: () => (this.dirty = true), onComplete: () => this.cb.onPhase('OUTFIT_DETAIL') })
  }
  closeDetail(restore: 'space' | 'grid') {
    this.cb.onPhase('OUTFIT_CLOSING')
    gsap.to(this.anim, { d: 0, duration: this.dur(0.85), ease: 'expo.inOut', overwrite: 'auto', onUpdate: () => (this.dirty = true), onComplete: () => { this.detailIdx = -1; this.cb.onPhase(restore === 'grid' ? 'GRID_IDLE' : 'SPACE_IDLE') } })
  }
  /** Snap everything to its end state (tests / reduced motion / resize while animating). */
  finish() { gsap.killTweensOf(this.anim); this.dirty = true }
  destroy() {
    gsap.ticker.remove(this.tick); gsap.killTweensOf(this.anim); this.ro.disconnect(); this.gesture.destroy()
    document.removeEventListener('visibilitychange', this.visHandler); clearTimeout(this.wheelTimer)
  }

  /* ---------- internals ---------- */
  private release(vUnits: number) {
    const n = this.outfits.length
    const proj = this.pos + Math.max(-3.5, Math.min(3.5, vUnits)) * 0.22
    this.target = Math.round(proj)
    if (this.target === Math.round(this.pos) && Math.abs(vUnits) < 0.2) this.target = Math.round(this.pos)
    this.vel = this.reduced ? 0 : vUnits * 0.6
    void n; this.cb.onPhase('SPACE_SETTLING'); this.dirty = true
  }
  private tap(t: HTMLElement, _e: PointerEvent) {
    void _e
    if (!this.enabled || this.anim.d > 0.01) return
    const m = t.closest('[data-model]') as HTMLElement | null
    if (!m) return
    const i = Number(m.dataset.model)
    const centre = this.anim.g > 0.5 ? false : Math.abs(wrapRel(i, this.pos, this.outfits.length)) < 0.35
    this.cb.onTapModel(i, centre)
  }
  private measure() {
    const r = this.el.root.getBoundingClientRect()
    this.vp = { w: r.width, h: r.height, mobile: r.width < 720 }
    const eh = elementHeight(this.vp)
    this.outfits.forEach((o, i) => { const m = this.el.models[i]; m.style.height = `${eh}px`; m.style.width = `${eh * o.aspect}px` })
    this.dirty = true
  }
  private tick = (_time: number, deltaMs: number) => {
    void _time
    const dt = Math.min(deltaMs, 50) / 1000
    if (!this.dragging && this.target !== null) {
      if (this.reduced) { this.pos = this.target; this.vel = 0 } else {
        let left = dt
        while (left > 0) {
          const h = Math.min(left, 1 / 120); left -= h
          const acc = SPRING_K * (this.target - this.pos) - SPRING_C * this.vel
          this.vel += acc * h; this.pos += this.vel * h
        }
      }
      this.dirty = true
      if (Math.abs(this.target - this.pos) < 0.0006 && Math.abs(this.vel) < 0.01) {
        this.pos = this.target; this.vel = 0; this.target = null
        if (this.anim.g < 0.01 && this.anim.d < 0.01) this.cb.onPhase('SPACE_IDLE')
      }
    }
    const idx = this.index
    if (idx !== this.lastIdx) { this.lastIdx = idx; this.cb.onIndex(idx) }
    // hover boost easing
    for (let i = 0; i < this.hover.length; i++) {
      const want = i === this.hoverIdx ? 1 : 0
      if (Math.abs(this.hover[i] - want) > 0.002) { this.hover[i] += (want - this.hover[i]) * Math.min(1, dt * 10); this.dirty = true }
    }
    if (this.dirty) { this.dirty = false; this.render() }
  }

  private render() {
    const { vp, anim } = this
    const n = this.outfits.length, eh = elementHeight(vp)
    const det = detailPose(vp)
    for (let i = 0; i < n; i++) {
      const o = this.outfits[i]
      const rel = wrapRel(i, this.pos, n)
      const sp = spatialPose(rel, vp)
      let pose: Pose = mixPose(sp, gridPose(i, vp), anim.g)
      if (anim.d > 0) {
        if (i === this.detailIdx) pose = mixPose(pose, det, anim.d)
        else {
          const dir = pose.x < vp.w / 2 ? -1 : 1
          pose = { ...pose, x: pose.x + dir * vp.w * 0.45 * anim.d, y: pose.y - 20 * anim.d, scale: pose.scale * (1 - 0.18 * anim.d), opacity: 1 - anim.d, blur: pose.blur + 3 * anim.d }
        }
      }
      // intro stagger
      const order = Math.abs(rel)
      const p = Math.min(1, Math.max(0, anim.intro * 1.7 - order * 0.1))
      const e = 1 - Math.pow(1 - p, 3)
      const scale = pose.scale * (0.9 + 0.1 * e) * (1 + 0.04 * this.hover[i])
      const y = pose.y + (1 - e) * 60
      const op = pose.opacity * e
      const m = this.el.models[i]
      const h = eh * scale, w = h * o.aspect
      m.style.transform = `translate3d(${(pose.x - w / 2).toFixed(2)}px, ${(y - o.footY * h).toFixed(2)}px, 0) scale(${scale.toFixed(4)})`
      m.style.transformOrigin = '0 0'
      m.style.transform = `translate3d(${(pose.x - w / 2).toFixed(2)}px, ${(y - o.footY * h).toFixed(2)}px, 0) scale(${scale.toFixed(4)})`
      m.style.zIndex = String(i === this.detailIdx && anim.d > 0 ? 500 : anim.g > 0.5 ? 100 : pose.z)
      m.style.opacity = op.toFixed(3)
      m.style.visibility = op < 0.01 ? 'hidden' : 'visible'
      m.style.setProperty('--shadow', pose.shadow.toFixed(3))
      m.style.setProperty('--inv', (1 / scale).toFixed(3))
      const b = Math.round(pose.blur * 10) / 10
      if (b !== this.lastBlur[i]) { this.lastBlur[i] = b; this.el.imgs[i].style.filter = b > 0.05 ? `blur(${b}px)` : 'none' }
      const lab = this.el.labels[i]
      if (lab) {
        const lp = gridLabelPos(i, vp), lo = anim.g * (1 - anim.d)
        lab.style.transform = `translate3d(${lp.x.toFixed(1)}px, ${lp.y.toFixed(1)}px, 0) translateX(-50%)`
        lab.style.opacity = lo.toFixed(3)
      }
    }
  }
}
