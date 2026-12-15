import { useEffect, useRef } from 'react'
import { OUTFITS } from '../../data/outfits'
import { Stage } from '../../engines/motion-controller'
import { setStage, getStage } from '../../engines/stageRef'
import { prefersReduced, useStore } from '../../store/useStore'
import { resolved } from '../../utils/assets'
import { Hotspots } from '../hotspots/Hotspots'

/** Full-viewport studio. Models are persistent DOM nodes positioned imperatively by the Stage engine. */
export function Showroom() {
  const rootRef = useRef<HTMLDivElement>(null)
  const modelRefs = useRef<HTMLDivElement[]>([])
  const imgRefs = useRef<HTMLImageElement[]>([])
  const labelRefs = useRef<HTMLDivElement[]>([])
  const loaded = useStore(s => s.loaded)
  const mode = useStore(s => s.mode)
  const detailId = useStore(s => s.detailId)
  const reducedPref = useStore(s => s.reducedMotion)
  const first = useRef({ mode: true, detail: true })

  useEffect(() => {
    const st = useStore.getState
    const stage = new Stage(
      { root: rootRef.current!, models: modelRefs.current, imgs: imgRefs.current, labels: labelRefs.current },
      OUTFITS,
      {
        onIndex: i => st().setActiveIndex(i),
        onPhase: p => st().setPhase(p),
        onTapModel: (i, centre) => {
          if (st().mode === 'grid' || centre) st().openDetail(OUTFITS[i].id)
          else stage.goTo(i)
        },
      },
    )
    stage.setReduced(prefersReduced(st().reducedMotion))
    setStage(stage)
    return () => { stage.destroy(); setStage(null) }
  }, [])

  useEffect(() => { if (loaded) getStage()?.start() }, [loaded])
  useEffect(() => { getStage()?.setReduced(prefersReduced(reducedPref)); document.documentElement.classList.toggle('reduced', prefersReduced(reducedPref)) }, [reducedPref])
  useEffect(() => { if (first.current.mode) { first.current.mode = false; return } getStage()?.setMode(mode) }, [mode])
  useEffect(() => {
    if (first.current.detail) { first.current.detail = false; return }
    const s = getStage(); if (!s) return
    if (detailId) s.openDetail(OUTFITS.findIndex(o => o.id === detailId))
    else s.closeDetail(useStore.getState().mode)
  }, [detailId])

  // keyboard carousel
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = useStore.getState(); const t = e.target as HTMLElement
      if (t.closest('input,select,textarea,[role=dialog]') || s.indexOpen || s.bagOpen || s.checkoutOpen || s.catalogOpen || s.info || s.detailId || !s.loaded) return
      if (e.key === 'ArrowRight') { e.preventDefault(); s.mode === 'space' ? getStage()?.step(1) : getStage()?.goTo((s.activeIndex + 1) % OUTFITS.length) }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); s.mode === 'space' ? getStage()?.step(-1) : getStage()?.goTo((s.activeIndex + OUTFITS.length - 1) % OUTFITS.length) }
      else if (e.key === 'Enter' && t.tagName !== 'BUTTON') s.openDetail(OUTFITS[s.activeIndex].id)
    }
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="stage-wrap">
      <div ref={rootRef} className="stage" data-cursor="DRAG" data-stage>
        {OUTFITS.map((o, i) => (
          <div
            key={o.id}
            ref={el => { if (el) modelRefs.current[i] = el }}
            className="model" data-model={i} data-outfit={o.id}
            style={{ ['--foot' as string]: o.footY, opacity: 0, visibility: 'hidden' }}
            role="button" tabIndex={0} aria-label={`Outfit ${String(o.no).padStart(2, '0')} ${o.name}`}
            onKeyDown={e => { if (e.key === 'Enter') { e.stopPropagation(); useStore.getState().openDetail(o.id) } }}
          >
            <span className="floor-shadow" />
            <img ref={el => { if (el) imgRefs.current[i] = el }} className="figure" src={resolved[o.id]?.src ?? o.placeholder} alt={o.alt} draggable={false} decoding="async" />
            {detailId === o.id && <Hotspots outfit={o} />}
          </div>
        ))}
        {OUTFITS.map((o, i) => (
          <div key={o.id} ref={el => { if (el) labelRefs.current[i] = el }} className="grid-label" style={{ opacity: 0 }} aria-hidden>
            <div className="mono text-muted">{String(o.no).padStart(2, '0')}</div>
            <div className="cond text-[22px] mt-1">{o.name}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
