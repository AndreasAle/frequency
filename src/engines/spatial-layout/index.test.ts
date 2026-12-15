import { describe, expect, it } from 'vitest'
import { detailPose, elementHeight, gridPose, hotspotToStage, mixPose, spatialPose, wrapRel } from './index'

const D = { w: 1440, h: 900, mobile: false }, M = { w: 390, h: 844, mobile: true }
describe('spatial layout', () => {
  it('wraps circularly', () => {
    expect(wrapRel(0, 8)).toBe(1); expect(wrapRel(8, 0)).toBe(-1); expect(wrapRel(4, 0)).toBe(4); expect(wrapRel(5, 0)).toBe(-4)
  })
  it('centre model is largest, sharpest and in front', () => {
    const c = spatialPose(0, D), n = spatialPose(1, D), f = spatialPose(3, D)
    expect(c.scale).toBeGreaterThan(n.scale); expect(n.scale).toBeGreaterThan(f.scale)
    expect(c.blur).toBe(0); expect(f.blur).toBeGreaterThan(n.blur)
    expect(c.z).toBeGreaterThan(n.z); expect(c.x).toBeCloseTo(720)
  })
  it('is continuous (no scale jumps)', () => {
    for (let r = -4.5; r < 4.5; r += 0.01) expect(Math.abs(spatialPose(r + 0.01, D).scale - spatialPose(r, D).scale)).toBeLessThan(0.02)
  })
  it('is symmetric', () => { expect(spatialPose(-2, D).scale).toBeCloseTo(spatialPose(2, D).scale); expect(spatialPose(-2, D).x - 720).toBeCloseTo(-(spatialPose(2, D).x - 720)) })
  it('grid cells are 3x3 inside the viewport and not larger than the element', () => {
    for (const vp of [D, M]) for (let i = 0; i < 9; i++) { const p = gridPose(i, vp); expect(p.x).toBeGreaterThan(0); expect(p.x).toBeLessThan(vp.w); expect(p.y).toBeLessThan(vp.h); expect(p.scale).toBeLessThanOrEqual(1.0001) }
    expect(gridPose(0, D).y).toBeLessThan(gridPose(3, D).y); expect(gridPose(0, D).x).toBeLessThan(gridPose(1, D).x)
  })
  it('detail pose fits on screen', () => {
    for (const vp of [D, M]) { const p = detailPose(vp); const h = elementHeight(vp) * p.scale; expect(p.y - h).toBeGreaterThanOrEqual(0); expect(p.y).toBeLessThanOrEqual(vp.h) }
  })
  it('hotspots follow the pose', () => {
    const p = detailPose(D); const a = hotspotToStage({ x: 0.5, y: 0.5 }, p, D, 2 / 3, 0.965)
    expect(a.x).toBeCloseTo(p.x); const q = mixPose(p, { ...p, scale: p.scale / 2 }, 1); expect(hotspotToStage({ x: 0.5, y: 0.965 }, q, D, 2 / 3, 0.965).y).toBeCloseTo(q.y)
  })
})
