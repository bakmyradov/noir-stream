import { useEffect, useEffectEvent, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { getMovie, IMG } from '../api'
import { PageError, PageLoading } from '../components/PageState'
import Topbar from '../components/Topbar'
import Player from '../components/Player'
import DetailHero from '../components/DetailHero'
import DetailSection from '../components/DetailSection'
import CastRow from '../components/CastRow'
import { GenreLinks, PeopleLine } from '../components/CreditLinks'
import { PosterGrid, ResultCard, SHORT_GRID_SIZE, shortGridItem } from '../components/PosterCard'
import HeartButton from '../components/HeartButton'
import Overview from '../components/Overview'
import PlayButton from '../components/PlayButton'
import { usePageTitle } from '../hooks/usePageTitle'
import { useLibrary } from '../library/useLibrary'
import { resultKey } from '../media'
import type { MovieDetails } from '../types'

export default function MoviePage() {
  const { id } = useParams<{ id: string }>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [movie, setMovie] = useState<MovieDetails | null>(null)
  const [playing, setPlaying] = useState(false)
  const { recordOpen, loading: libraryLoading } = useLibrary()
  // Continue watching links here with ?play=1.
  const [searchParams] = useSearchParams()
  const autoplay = searchParams.has('play')

  usePageTitle(movie?.title)
  useEffect(() => {
    if (!id) return
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPlaying(autoplay)
    setMovie(null)
    setFailed(false)
    const controller = new AbortController()
    getMovie(id, controller.signal)
      .then(setMovie)
      .catch((e) => {
        if ((e as Error).name === 'AbortError') return
        setFailed(true)
      })
    return () => controller.abort()
  }, [id, attempt, autoplay])

  function record() {
    if (!movie) return
    void recordOpen({
      tmdb_id: movie.id,
      media_type: 'movie',
      title: movie.title,
      poster_path: movie.poster_path,
    })
  }

  // Playing from a link has no click to save it, so do it here once the library has
  // loaded: before that, the loaded rows would overwrite this one.
  const recordAutoplay = useEffectEvent(record)
  useEffect(() => {
    if (autoplay && movie && !libraryLoading) recordAutoplay()
  }, [autoplay, movie, libraryLoading])

  if (!id) return null
  if (failed) return <PageError onRetry={() => setAttempt((n) => n + 1)} />
  if (!movie) return <PageLoading />

  const year = (movie.release_date || '').slice(0, 4)
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : null
  const directors = (movie.credits?.crew ?? []).filter((c) => c.job === 'Director')
  const cast = movie.credits?.cast ?? []
  const recommendations = movie.recommendations ?? []

  return (
    <div className="min-h-svh bg-bg animate-fade-in">
      <Topbar />

      {!playing && <DetailHero backdropPath={movie.backdrop_path} />}

      {playing && (
        <Player mediaKey={`movie-${id}`} title={movie.title} urlFor={(source) => source.movie(id)} />
      )}

      <div
        className={`relative flex items-start gap-10 px-12 pb-15 animate-fade-up [animation-delay:0.1s] max-[600px]:flex-col max-[600px]:px-5 ${
          playing ? 'mt-0 pt-8' : 'mt-[-180px] max-[600px]:mt-[-100px]'
        }`}
      >
        <div className="shrink-0 max-[600px]:hidden">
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
          <div className="flex flex-wrap items-center gap-3 mb-4 text-xs text-fg-muted">
            {year && <span>{year}</span>}
            {!!movie.runtime && <span>{movie.runtime} min</span>}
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
          {movie.overview && <Overview text={movie.overview} />}
          <PeopleLine label="Directed by" people={directors} />
          <div className="flex items-center gap-2.5 self-start">
            <PlayButton
              onClick={() => {
                setPlaying(true)
                record()
              }}
            >
              {playing ? 'Now playing' : 'Play'}
            </PlayButton>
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
          <PosterGrid>
            {recommendations.slice(0, SHORT_GRID_SIZE).map((item) => (
              <ResultCard key={resultKey(item)} item={item} className={shortGridItem} />
            ))}
          </PosterGrid>
        </DetailSection>
      )}
    </div>
  )
}
