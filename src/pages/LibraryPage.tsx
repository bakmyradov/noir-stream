import { useMemo } from 'react'
import { SegmentedTabs } from '../components/FilterControls'
import PosterCard, { PosterGrid } from '../components/PosterCard'
import Topbar from '../components/Topbar'
import { usePageTitle } from '../hooks/usePageTitle'
import { useUrlParams } from '../hooks/useUrlParams'
import { useLibrary } from '../library/useLibrary'
import { resumeHref, resumeLabel } from '../library/resume'
import { IMG } from '../api'
import type { LibraryRow } from '../lib/database.types'

type Tab = 'watchlist' | 'continue' | 'history'

const TABS: { id: Tab; label: string }[] = [
  { id: 'watchlist', label: 'Watchlist' },
  { id: 'continue', label: 'Continue watching' },
  { id: 'history', label: 'History' },
]

function Card({ it, onRemove }: { it: LibraryRow; onRemove?: () => void }) {
  const label = it.title ?? `${it.media_type} ${it.tmdb_id}`
  const subtitle = resumeLabel(it) ?? (it.media_type === 'tv' ? 'Series' : 'Movie')
  return (
    <PosterCard to={resumeHref(it)} title={label} imageUrl={IMG.posterLarge(it.poster_path)} subtitle={subtitle}>
      {onRemove && (
        <button
          type="button"
          aria-label={`Remove ${label} from history`}
          title="Remove from history"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            onRemove()
          }}
          className="absolute top-1.5 right-1.5 z-10 flex size-7 items-center justify-center rounded-[2px] border border-white/15 bg-black/65 text-fg-muted opacity-0 transition-[opacity,color,border-color,background] duration-200 cursor-pointer group-hover:opacity-100 focus-visible:opacity-100 max-[600px]:opacity-100 hover:border-white/40 hover:bg-black/85 hover:text-fg"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      )}
    </PosterCard>
  )
}

export default function LibraryPage() {
  const { items, loading, loadFailed, retryLoad, removeFromHistory, clearHistory } = useLibrary()
  usePageTitle('Your library')
  const [params, update] = useUrlParams()
  const tab = TABS.find((t) => t.id === params.get('tab'))?.id ?? 'watchlist'

  const filtered = useMemo(() => {
    if (tab === 'watchlist') {
      return items.filter((it) => it.favorited)
    }
    const withOpen = items.filter((it) => !!it.last_opened_at)
    withOpen.sort((a, b) => (b.last_opened_at ?? '').localeCompare(a.last_opened_at ?? ''))
    return tab === 'continue' ? withOpen.slice(0, 50) : withOpen
  }, [items, tab])

  return (
    <div className="min-h-svh bg-bg animate-fade-in">
      <Topbar />
      <div className="px-12 pt-[100px] pb-15 max-[600px]:px-5 max-[600px]:pt-[80px]">
        <h1 className="font-heading text-[48px] font-normal tracking-[-0.01em] text-fg mb-6 max-[600px]:text-[38px]">
          Your library
        </h1>

        <div className="flex flex-wrap items-center justify-between gap-1.5 mb-8">
          <SegmentedTabs label="Library section" tabs={TABS} active={tab} onChange={(t) => update({ tab: t === 'watchlist' ? null : t })} />
          {tab === 'history' && filtered.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Clear your entire watch history? This also empties Continue Watching.')) {
                  void clearHistory()
                }
              }}
              className="px-4 py-1.5 rounded-[2px] border border-white/10 font-sans text-[14px] text-fg-muted cursor-pointer transition-all duration-200 hover:border-white/22 hover:text-fg"
            >
              Clear history
            </button>
          )}
        </div>

        {loading ? (
          <div className="text-fg-muted py-12 text-center text-[15px]">
            Loading…
          </div>
        ) : loadFailed ? (
          <div role="alert" className="text-fg-muted py-12 text-center text-[15px]">
            Couldn’t load your library.{' '}
            <button
              type="button"
              onClick={retryLoad}
              className="text-accent underline-offset-2 hover:underline cursor-pointer bg-transparent border-none p-0"
            >
              Try again
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-fg-muted py-12 text-center text-[15px]">
            {tab === 'watchlist'
              ? 'No favorites yet — heart a movie or show to save it here.'
              : 'Nothing here yet — start watching something.'}
          </div>
        ) : (
          <PosterGrid>
            {filtered.map((it) => (
              <Card
                key={`${it.media_type}-${it.tmdb_id}`}
                it={it}
                onRemove={
                  tab === 'watchlist'
                    ? undefined
                    : () => void removeFromHistory(it.tmdb_id, it.media_type)
                }
              />
            ))}
          </PosterGrid>
        )}
      </div>
    </div>
  )
}
