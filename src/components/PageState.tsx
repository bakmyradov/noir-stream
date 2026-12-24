import Topbar from './Topbar'

export function PageLoading() {
  return (
    <div className="flex items-center justify-center min-h-svh text-fg-muted text-[13px] tracking-widest uppercase">
      Loading…
    </div>
  )
}

/** Full-page message for a detail page whose data couldn't be fetched. */
export function PageError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="min-h-svh bg-bg">
      <Topbar />
      <div role="alert" className="flex flex-col items-center justify-center gap-4 min-h-svh px-5 text-center text-[13px] text-fg-muted">
        Couldn’t load this page. Check your connection, or the link may be wrong.
        <button
          type="button"
          onClick={onRetry}
          className="px-6 py-2.5 rounded-[2px] border border-white/12 font-sans text-[11px] tracking-[0.18em] uppercase text-fg-muted cursor-pointer transition-all duration-200 hover:border-white/25 hover:text-fg"
        >
          Try again
        </button>
      </div>
    </div>
  )
}
