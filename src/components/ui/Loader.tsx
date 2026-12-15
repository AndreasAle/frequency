export function Loader({ progress, done }: { progress: number; done: boolean }) {
  return (
    <div className="fixed inset-0 z-[950] bg-canvas grid place-items-center transition-opacity duration-700" style={{ opacity: done ? 0 : 1, pointerEvents: done ? 'none' : 'auto' }} role="status" aria-live="polite">
      <div className="text-center">
        <div className="cond text-[44px]">FREQUENCY<sup className="text-[.45em] align-top">®</sup></div>
        <div className="mono text-muted mt-2">Tuning in… {Math.round(progress * 100)}%</div>
        <div className="mt-4 w-48 h-px bg-line relative mx-auto"><i className="absolute left-0 top-[-1px] h-[3px] bg-graphite transition-[width]" style={{ width: `${progress * 100}%` }} /></div>
      </div>
    </div>
  )
}
