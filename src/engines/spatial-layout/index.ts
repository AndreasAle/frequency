/**
 * Pure spatial maths. No DOM. A model is described by a Pose:
 *   x, y  – feet contact point (px, stage space)
 *   scale – multiplier of the element's natural height (elH)
 * The same Pose type is used by all three layouts (SPACE ring, GRID, DETAIL) so the
 * renderer can simply blend them: shared-element transitions without destroying DOM.
 */
export interface Viewport { w: number; h: number; mobile: boolean }
export interface Pose { x: number; y: number; scale: number; blur: number; z: number; opacity: number; shadow: number }

export const N_DEFAULT = 9
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const mod = (n: number, m: number) => ((n % m) + m) % m

/** Signed circular distance of item i from carousel position pos, in (-n/2, n/2]. */
export function wrapRel(i: number, pos: number, n = N_DEFAULT): number {
  let r = mod(i - pos, n)
  if (r > n / 2) r -= n
  return r
}

export const panelWidth = (vp: Viewport) => (vp.mobile ? 0 : clamp(vp.w * 0.34, 380, 480))

function centerHeight(vp: Viewport) { return vp.mobile ? vp.h * 0.64 : Math.min(vp.h * 0.74, vp.h - 96 - 84) }
function detailHeight(vp: Viewport) {
  if (vp.mobile) return vp.h * 0.54 - 96
  // never wider than the space left of the receipt panel (aspect 2:3)
  return Math.min(vp.h * 0.84, vp.h - 70 - 36, (vp.w - panelWidth(vp) - 40) * 1.5)
}
function gridRegion(vp: Viewport) {
  return vp.mobile
    ? { x: 10, y: 92, w: vp.w - 20, h: vp.h - 92 - 130 }
    : { x: vp.w * 0.17, y: 84, w: vp.w * 0.66, h: vp.h - 84 - 92 }
}
function gridModelHeight(vp: Viewport) {
  const r = gridRegion(vp), cw = r.w / 3, ch = r.h / 3
  return Math.min(ch * 0.8, (cw / (2 / 3)) * 0.92)
}
/** Natural pixel height of the model element: the largest height it is ever shown at. */
export function elementHeight(vp: Viewport): number {
  return Math.max(centerHeight(vp), detailHeight(vp), gridModelHeight(vp))
}

export function spatialPose(rel: number, vp: Viewport): Pose {
  const theta = rel * 0.75
  const z = Math.cos(theta)
  const t = (z + 1) / 2
  const eh = elementHeight(vp)
  const scale = (0.3 + 0.7 * Math.pow(t, 3)) * (centerHeight(vp) / eh)
  const Rx = vp.mobile ? vp.w * 0.62 : vp.w * 0.38
  const yFront = vp.mobile ? vp.h - 118 : vp.h - 96
  const lift = vp.h * (vp.mobile ? 0.2 : 0.26)
  const a = Math.abs(rel)
  return {
    x: vp.w / 2 + Math.sin(theta) * Rx,
    y: yFront - (1 - t) * lift,
    scale,
    blur: clamp((a - 0.9) * (vp.mobile ? 1.1 : 1.6), 0, vp.mobile ? 2.6 : 3.6),
    z: Math.round(z * 100) + 100,
    opacity: 1,
    shadow: 0.34 * (0.45 + 0.55 * t),
  }
}

export function gridPose(index: number, vp: Viewport): Pose {
  const r = gridRegion(vp), cw = r.w / 3, ch = r.h / 3
  const col = index % 3, row = Math.floor(index / 3)
  const eh = elementHeight(vp)
  return {
    x: r.x + cw * (col + 0.5), y: r.y + ch * row + ch * 0.84, scale: gridModelHeight(vp) / eh,
    blur: 0, z: 100, opacity: 1, shadow: 0.28,
  }
}
export function gridLabelPos(index: number, vp: Viewport) {
  const p = gridPose(index, vp); return { x: p.x, y: p.y + 8 }
}

export function detailPose(vp: Viewport): Pose {
  const eh = elementHeight(vp)
  const dh = detailHeight(vp)
  return {
    x: vp.mobile ? vp.w / 2 : (vp.w - panelWidth(vp)) / 2,
    y: vp.mobile ? vp.h * 0.54 - 8 : vp.h - 36,
    scale: dh / eh, blur: 0, z: 400, opacity: 1, shadow: 0.38,
  }
}

export function mixPose(a: Pose, b: Pose, t: number): Pose {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), scale: lerp(a.scale, b.scale, t), blur: lerp(a.blur, b.blur, t), z: t > 0.5 ? b.z : a.z, opacity: lerp(a.opacity, b.opacity, t), shadow: lerp(a.shadow, b.shadow, t) }
}

/** Map a normalised point of the character image to stage pixels, given the element's pose. */
export function hotspotToStage(pt: { x: number; y: number }, pose: Pose, vp: Viewport, aspect: number, footY: number) {
  const eh = elementHeight(vp), h = eh * pose.scale, w = h * aspect
  return { x: pose.x - w / 2 + pt.x * w, y: pose.y - footY * h + pt.y * h }
}
