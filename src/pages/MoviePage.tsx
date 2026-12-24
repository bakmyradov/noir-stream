import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getMovie, IMG } from '../api'
import { PageError, PageLoading } from '../components/PageState'
import Topbar from '../components/Topbar'
import SourceSelector from '../components/SourceSelector'
import DetailHero from '../components/DetailHero'
import DetailSection from '../components/DetailSection'
import CastRow from '../components/CastRow'
import { GenreLinks, PeopleLine } from '../components/CreditLinks'
import { PosterRow } from '../components/PosterCard'
import HeartButton from '../components/HeartButton'
import { DEFAULT_SOURCE } from '../sources'
import { useEmbedFallback } from '../hooks/useEmbedFallback'
import { useLibrary } from '../library/useLibrary'
import type { MovieDetails } from '../types'

export default function MoviePage() {
  const { id } = useParams<{ id: string }>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [movie, setMovie] = useState<MovieDetails | null>(null)
  const [playing, setPlaying] = useState(false)
  const [sourceId, setSourceId] = useState(DEFAULT_SOURCE)
  const { recordOpen } = useLibrary()

  useEffect(() => {
    if (!id) return
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPlaying(false)
    setMovie(null)
    setFailed(false)
    setSourceId(DEFAULT_SOURCE)
    const controller = new AbortController()
    getMovie(id, controller.signal)
      .then(setMovie)
      .catch((e) => {
        if ((e as Error).name === 'AbortError') return
        setFailed(true)
      })
    return () => controller.abort()
  }, [id, attempt])

  const { source, remaining, total, onIframeLoad, onIframeError, reset } = useEmbedFallback(
    sourceId,
    setSourceId,
    `movie-${id}`,
    playing,
  )

  if (!id) return null
  if (failed) return <PageError onRetry={() => setAttempt((n) => n + 1)} />
  if (!movie) return <PageLoading />

  const year = (movie.release_date || '').slice(0, 4)
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : null
  const embedUrl = source.movie(id)
  const directors = (movie.credits?.crew ?? []).filter((c) => c.job === 'Director')
  const cast = movie.credits?.cast ?? []
  const recommendations = movie.recommendations ?? []

  return (
    <div className="min-h-svh bg-bg animate-fade-in">
      <Topbar collapsibleSearch />

      {!playing && <DetailHero backdropPath={movie.backdrop_path} />}

      {playing && (
        <>
          {/* Clear the fixed Topbar so the embed's own top controls stay clickable */}
          <div className="w-full aspect-video bg-black overflow-hidden mt-[60px] max-[600px]:mt-[52px]">
            {/* Cross-origin iframes don't reliably emit `error`; the watchdog
                inside useEmbedFallback is the primary fallback path. */}
            <iframe
              key={`${id}-${sourceId}`}
              src={embedUrl}
              allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              title={movie.title}
              onLoad={onIframeLoad}
              onError={onIframeError}
              className="size-full border-none block"
            />
          </div>
          <SourceSelector
            active={sourceId}
            remaining={remaining}
            total={total}
            onChange={(id) => { setSourceId(id); reset() }}
          />
        </>
      )}

      <div
        className={`relative flex items-start gap-10 px-12 pb-15 animate-fade-up [animation-delay:0.1s] max-[600px]:flex-col max-[600px]:px-5 ${
          playing ? 'mt-0 pt-8' : 'mt-[-180px] max-[600px]:mt-[-100px]'
        }`}
      >
        <div className="shrink-0">
          {IMG.poster(movie.poster_path) && (
            <img
              src={IMG.poster(movie.poster_path) ?? undefined}
              alt={movie.title}
              className="w-40 rounded-[2px] block shadow-[0_20px_60px_rgba(0,0,0,0.7),0_0_0_1px_rgba(255,255,255,0.06)]"
            />
          )}
        </div>
        <div className={`flex-1 flex flex-col ${playing ? 'pt-0' : 'pt-[120px] max-[600px]:pt-0'}`}>
          <h1 className="font-heading text-[52px] font-normal leading-[1.05] tracking-[-0.01em] text-fg mb-3.5 max-[600px]:text-4xl">
            {movie.title}
          </h1>
          <div className="flex flex-wrap items-center gap-3 mb-4 text-xs text-fg-muted tracking-[0.06em] uppercase">
            {year && <span>{year}</span>}
            {movie.runtime && <span>{movie.runtime} min</span>}
            {rating && (
              <span className="flex items-center gap-1.5 text-accent font-normal">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8 .25a.75.75 0 01.673.418l1.882 3.815 4.21.612a.75.75 0 01.416 1.279l-3.046 2.97.719 4.192a.75.75 0 01-1.088.791L8 12.347l-3.766 1.98a.75.75 0 01-1.088-.79l.72-4.194L.818 6.374a.75.75 0 01.416-1.28l4.21-.611L7.327.668A.75.75 0 018 .25z"/>
                </svg>
                {rating}
              </span>
            )}
            <GenreLinks genres={movie.genres} type="movie" />
          </div>
          {movie.overview && (
            <p className="text-sm leading-[1.75] text-fg-muted max-w-[560px] font-light mt-4">
              {movie.overview}
            </p>
          )}
          <PeopleLine label="Directed by" people={directors} />
          <div className="flex items-center gap-2.5 self-start">
            <button
              onClick={() => {
                setPlaying(true)
                void recordOpen({
                  tmdb_id: Number(id),
                  media_type: 'movie',
                  title: movie.title,
                  poster_path: movie.poster_path,
                })
              }}
              className="inline-flex items-center gap-2.5 bg-accent text-bg-[#080810] border-none rounded-[2px] px-9 py-3 font-sans text-xs font-medium tracking-widest uppercase cursor-pointer mt-6 self-start transition-[filter,transform] duration-200 hover:brightness-110 hover:-translate-y-px"
            >
              <svg width="10" height="12" viewBox="0 0 10 12" fill="currentColor">
                <path d="M1 1l8 5L1 11V1z"/>
              </svg>
              {playing ? 'Now Playing' : 'Play Now'}
            </button>
            <HeartButton
              snapshot={{
                tmdb_id: Number(id),
                media_type: 'movie',
                title: movie.title,
                poster_path: movie.poster_path,
              }}
            />
          </div>
        </div>
      </div>

      {cast.length > 0 && (
        <DetailSection label="Cast">
          <CastRow cast={cast} />
        </DetailSection>
      )}

      {recommendations.length > 0 && (
        <DetailSection label="More like this">
          <PosterRow label="More like this" items={recommendations} />
        </DetailSection>
      )}
    </div>
  )
}
