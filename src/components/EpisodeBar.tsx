import type { Neighbours } from '../episodes'
import type { ActiveEpisode, Episode } from '../types'

interface EpisodeBarProps {
  active: ActiveEpisode
  neighbours: Neighbours
  onPlay: (episode: Episode) => void
}

const buttonClasses =
  'shrink-0 px-3.5 py-2 rounded-[2px] border border-white/12 bg-transparent font-sans text-xs text-fg-muted cursor-pointer transition-[color,border-color,background] duration-200 enabled:hover:text-fg enabled:hover:border-white/25 enabled:hover:bg-white/5 disabled:opacity-40 disabled:cursor-default'

function hint(ep: Episode | undefined) {
  return ep && `S${ep.season_number} E${ep.episode_number}: ${ep.name}`
}

/** What's playing, with the episodes either side of it. Sits under the player. */
export default function EpisodeBar({ active, neighbours, onPlay }: EpisodeBarProps) {
  const { current, previous, next } = neighbours
  return (
    <div className="flex items-center gap-2 px-12 py-2.5 bg-bg2 border-b border-white/5 max-[600px]:px-5">
      <p aria-live="polite" className="flex-1 min-w-0 truncate text-[15px] text-fg">
        <span className="text-accent">S{active.season} E{active.episode}</span>
        {current && ` ${current.name}`}
      </p>
      <button
        type="button"
        disabled={!previous}
        title={hint(previous)}
        aria-label="Previous episode"
        onClick={() => previous && onPlay(previous)}
        className={buttonClasses}
      >
        <span className="max-[600px]:hidden">Previous</span>
        <span className="min-[601px]:hidden">Prev</span>
      </button>
      <button
        type="button"
        disabled={!next}
        title={hint(next)}
        aria-label="Next episode"
        onClick={() => next && onPlay(next)}
        className={buttonClasses}
      >
        Next
      </button>
    </div>
  )
}
