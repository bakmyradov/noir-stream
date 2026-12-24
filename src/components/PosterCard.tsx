import { Link } from 'react-router-dom'
import { IMG } from '../api'
import { hrefOf, mediaSubtitle, ratingOf, titleOf } from '../media'
import type { SearchResult } from '../types'

interface PosterCardProps {
  to: string
  title: string
  imageUrl: string | null
  subtitle?: string | null
  rating?: number
  className?: string
  /** Overlay controls drawn on top of the poster (e.g. a remove button). */
  children?: React.ReactNode
}

export default function PosterCard({ to, title, imageUrl, subtitle, rating, className = '', children }: PosterCardProps) {
  return (
    <Link to={to} title={title} className={`group block min-w-0 outline-none ${className}`}>
      <div className="relative aspect-[2/3] rounded-[3px] overflow-hidden bg-bg3 outline-2 outline-offset-3 outline-transparent transition-[outline-color] duration-200 group-hover:outline-white/40 group-focus-visible:outline-accent">
        {imageUrl ? (
          <img src={imageUrl} alt="" loading="lazy" className="size-full object-cover" />
        ) : (
          <div className="size-full flex items-center justify-center font-heading text-5xl text-fg-muted">
            {(title || '?')[0]}
          </div>
        )}
        {children}
      </div>
      <span className="block mt-3 text-[18px] leading-[1.3] font-normal text-fg line-clamp-2 max-[600px]:text-[17px]">
        {title}
      </span>
      {(subtitle || rating) && (
        <span className="block text-[15px] leading-[1.5] text-fg-muted">
          {subtitle}
          {rating && (
            <span className={`text-accent whitespace-nowrap ${subtitle ? 'ml-2' : ''}`}>
              <span aria-hidden="true">★ </span>
              <span className="sr-only">Rated </span>
              {rating.toFixed(1)}
            </span>
          )}
        </span>
      )}
    </Link>
  )
}

interface ResultCardProps {
  item: SearchResult
  /** Replaces the default "Movie · 1999" / department line. */
  subtitle?: string
  className?: string
}

/** A poster card for any TMDB search result, person or title. */
export function ResultCard({ item, subtitle, className }: ResultCardProps) {
  if (item.media_type === 'person') {
    return (
      <PosterCard
        to={hrefOf(item)}
        title={item.name}
        imageUrl={IMG.profileLarge(item.profile_path)}
        subtitle={subtitle ?? item.known_for_department}
        className={className}
      />
    )
  }
  return (
    <PosterCard
      to={hrefOf(item)}
      title={titleOf(item)}
      imageUrl={IMG.posterLarge(item.poster_path)}
      subtitle={subtitle ?? mediaSubtitle(item)}
      rating={ratingOf(item)}
      className={className}
    />
  )
}

/** Six posters across on desktop, four on tablets, two on phones. */
export function PosterGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-6 gap-x-5 gap-y-8 max-[1100px]:grid-cols-4 max-[600px]:grid-cols-2 max-[600px]:gap-x-3.5 max-[600px]:gap-y-6">
      {children}
    </div>
  )
}

/** Fills whole rows of PosterGrid at every width. */
export const SHORT_GRID_SIZE = 12

/** Put on each child of a short grid to stop at three rows on phones. */
export const shortGridItem = 'max-[600px]:nth-[n+7]:hidden'
