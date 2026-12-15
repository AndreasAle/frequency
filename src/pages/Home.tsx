import { useEffect, useRef, useState } from 'react'
import { OUTFIT_BY_ID } from '../data/outfits'
import { Showroom } from '../components/showroom/Showroom'
import { Hud } from '../components/showroom/Hud'
import { ReceiptPanel } from '../components/receipt/Receipt'
import { IndexDrawer } from '../components/navigation/IndexDrawer'
import { InfoPanel } from '../components/navigation/InfoPanel'
import { CatalogList } from '../components/navigation/CatalogList'
import { BagDrawer } from '../components/cart/BagDrawer'
import { Checkout } from '../components/checkout/Checkout'
import { Cursor } from '../components/ui/Cursor'
import { Loader } from '../components/ui/Loader'
import { useStore } from '../store/useStore'
import { preloadAssets } from '../utils/assets'

export function Home() {
  const [progress, setProgress] = useState(0)
  const loaded = useStore(s => s.loaded)
  const detailId = useStore(s => s.detailId)
  const [panelId, setPanelId] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => { preloadAssets(setProgress).then(() => useStore.getState().setLoaded()) }, [])
  useEffect(() => {
    clearTimeout(timer.current)
    if (detailId) setPanelId(detailId); else timer.current = setTimeout(() => setPanelId(null), 700)
  }, [detailId])
  // Escape closes the detail view (dialogs handle their own Escape first)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { const s = useStore.getState(); if (e.key === 'Escape' && s.detailId && !s.bagOpen && !s.checkoutOpen && !s.indexOpen && !s.info && !s.catalogOpen) s.closeDetail() }
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <main>
      <h2 className="sr-only">FREQUENCY® Drop 001 — Human Frequencies. Use the arrow keys or the list view to browse nine outfits.</h2>
      <Showroom />
      <div className="grain" aria-hidden />
      <Hud />
      {panelId && <ReceiptPanel outfit={OUTFIT_BY_ID[panelId]} open={!!detailId} />}
      <IndexDrawer /><InfoPanel /><CatalogList /><BagDrawer /><Checkout />
      <Cursor />
      <Loader progress={progress} done={loaded} />
    </main>
  )
}
