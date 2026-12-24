import { Link } from 'react-router-dom'
import type { LibraryRow } from '../lib/database.types'
import { resumeHref, resumeLabel } from '../library/resume'
import { useLibrary } from '../library/useLibrary'
import Backdrop from './Backdrop'
import HomeSection from './HomeSection'

const itemClasses = 'max-[600px]:nth-[n+4]:hidden'

/** The signed-in user's latest titles as large cards. Renders nothing without any history. */
export default function ContinueWatching() {
  const { items, loading, loadFailed, retryLoad } = useLibrary()

  const recent = items
    .filter((it) => !!it.last_opened_at)
    .sort((a, b) => (b.last_opened_at ?? '').localeCompare(a.last_opened_at ?? ''))
    .slice(0, 6)

  if (!loading && !loadFailed && recent.length === 0) return null

  return (
    <HomeSection title="Continue watching" to="/library?tab=history" linkText="See history">
      {loadFailed && !loading ? (
        <p role="alert" className="text-[15px] text-fg-muted">
          Couldn’t load your history.{' '}
          <button
            type="button"
            onClick={retryLoad}
            className="text-accent underline-offset-2 hover:underline cursor-pointer bg-transparent border-none p-0"
          >
            Try again
          </button>
        </p>
      ) : (
        <ul
          aria-busy={loading}
          className="list-none grid grid-cols-3 gap-x-5 gap-y-7 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1"
        >
          {loading
            ? Array.from({ length: 3 }, (_, i) => (
                <li key={i}>
                  <div className="aspect-video rounded-[3px] bg-bg3" />
                  <div className="h-[62px]" />
                </li>
              ))
            : recent.map((it) => <ContinueCard key={`${it.media_type}-${it.tmdb_id}`} it={it} />)}
        </ul>
      )}
    </HomeSection>
  )
}

function ContinueCard({ it }: { it: LibraryRow }) {
  const isMovie = it.media_type === 'movie'
  // Shows open at their saved episode and start playing, so movies do the same.
  const href = isMovie ? `${resumeHref(it)}?play=1` : resumeHref(it)
  const action = isMovie ? 'Play' : resumeLabel(it) ? 'Resume' : 'Open'
  return (
    <li className={itemClasses}>
      <Link to={href} className="group block outline-none">
        <div className="relative">
          <Backdrop
            type={it.media_type}
            id={it.tmdb_id}
            className="aspect-video outline-2 outline-offset-3 outline-transparent transition-[outline-color] duration-200 group-hover:outline-white/40 group-focus-visible:outline-accent"
          />
          <span className="absolute left-4 bottom-4 flex items-center h-10 px-4.5 rounded-[3px] bg-accent text-bg text-[15px] font-medium">
            {action}
          </span>
        </div>
        <span className="block mt-3 text-[20px] leading-[1.3] font-normal text-fg line-clamp-1">
          {it.title ?? `${it.media_type} ${it.tmdb_id}`}
        </span>
        <span className="block text-[15px] text-fg-muted">
          {isMovie
            ? 'Movie'
            : resumeLabel(it)
              ? `Season ${it.last_season}, episode ${it.last_episode}`
              : 'Series'}
        </span>
      </Link>
    </li>
  )
}
