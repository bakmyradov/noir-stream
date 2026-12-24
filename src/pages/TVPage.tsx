import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { getTVShow, getSeason, IMG } from '../api'
import { PageError, PageLoading } from '../components/PageState'
import Topbar from '../components/Topbar'
import Player from '../components/Player'
import EpisodeBar from '../components/EpisodeBar'
import DetailHero from '../components/DetailHero'
import DetailSection from '../components/DetailSection'
import CastRow from '../components/CastRow'
import { GenreLinks, PeopleLine } from '../components/CreditLinks'
import { PosterGrid, ResultCard, SHORT_GRID_SIZE, shortGridItem } from '../components/PosterCard'
import HeartButton from '../components/HeartButton'
import Overview from '../components/Overview'
import PlayButton from '../components/PlayButton'
import { usePageTitle } from '../hooks/usePageTitle'
import { useNeighbours } from '../hooks/useNeighbours'
import { useLibrary } from '../library/useLibrary'
import { plural, resultKey } from '../media'
import type { ActiveEpisode, Episode, SeasonSummary, TVDetails } from '../types'

export default function TVPage() {
  const { id } = useParams<{ id: string }>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [show, setShow] = useState<TVDetails | null>(null)
  const [seasons, setSeasons] = useState<SeasonSummary[]>([])
  const [activeSeason, setActiveSeason] = useState<number>(1)
  const [episodes, setEpisodes] = useState<Episode[]>([])
  const [activeEp, setActiveEp] = useState<ActiveEpisode | null>(null)
  const [loadingEps, setLoadingEps] = useState(false)
  const [episodesError, setEpisodesError] = useState(false)
  const [episodesRetry, setEpisodesRetry] = useState(0)
  const { items, recordEpisode, loading: libraryLoading } = useLibrary()
  const [searchParams, setSearchParams] = useSearchParams()
  const neighbours = useNeighbours(id, seasons, activeEp)
  usePageTitle(show ? (activeEp ? `${show.name} S${activeEp.season} E${activeEp.episode}` : show.name) : undefined)
  const pendingPreselectRef = useRef<{ s: number; e: number } | null>(null)
  // The episode was opened from the URL and isn't in the history yet.
  const unrecordedRef = useRef(false)

  useEffect(() => {
    if (!id) return
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActiveEp(null)
    unrecordedRef.current = false
    setShow(null)
    setFailed(false)

    const sParam = Number(searchParams.get('s'))
    const eParam = Number(searchParams.get('e'))
    pendingPreselectRef.current =
      Number.isFinite(sParam) && sParam > 0 && Number.isFinite(eParam) && eParam > 0
        ? { s: sParam, e: eParam }
        : null

    const controller = new AbortController()
    getTVShow(id, controller.signal)
      .then((data) => {
        setShow(data)
        const real = (data.seasons ?? []).filter((s) => s.season_number > 0)
        setSeasons(real)
        const preselect = pendingPreselectRef.current
        const initialSeason =
          preselect && real.some((s) => s.season_number === preselect.s)
            ? preselect.s
            : real[0]?.season_number ?? 1
        setActiveSeason(initialSeason)
      })
      .catch((e) => {
        if ((e as Error).name === 'AbortError') return
        setFailed(true)
      })
    return () => controller.abort()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, attempt])

  useEffect(() => {
    if (!id || !activeSeason) return
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoadingEps(true)
    setEpisodesError(false)
    const controller = new AbortController()
    getSeason(id, activeSeason, controller.signal)
      .then((data) => {
        const eps = data.episodes ?? []
        setEpisodes(eps)
        const preselect = pendingPreselectRef.current
        if (preselect && preselect.s === activeSeason) {
          const match = eps.find((ep) => ep.episode_number === preselect.e)
          if (match) {
            unrecordedRef.current = true
            setActiveEp({ season: match.season_number, episode: match.episode_number })
          }
          pendingPreselectRef.current = null
        }
      })
      .catch((e) => {
        if ((e as Error).name === 'AbortError') return
        setEpisodes([])
        setEpisodesError(true)
      })
      // An aborted request was replaced by a newer one, which is still loading.
      .finally(() => {
        if (!controller.signal.aborted) setLoadingEps(false)
      })
    return () => controller.abort()
  }, [id, activeSeason, episodesRetry])

  function record(season: number, episode: number) {
    if (!id || !show) return
    unrecordedRef.current = false
    void recordEpisode(
      { tmdb_id: Number(id), media_type: 'tv', title: show.name, poster_path: show.poster_path },
      season,
      episode,
    )
  }

  // Resuming from a link plays without a click, so save it here. Wait for the library:
  // before that the user may be unknown, and the loaded rows would overwrite this one.
  const recordResumed = useEffectEvent(record)
  useEffect(() => {
    if (unrecordedRef.current && activeEp && show && !libraryLoading) {
      recordResumed(activeEp.season, activeEp.episode)
    }
  }, [activeEp, show, libraryLoading])

  function play(season: number, episode: number) {
    // A link's episode that is still loading must not replace the one just picked.
    pendingPreselectRef.current = null
    setActiveSeason(season)
    setActiveEp({ season, episode })
    // The page scrolls inside <body>, not the window (see ScrollManager in App.tsx).
    document.body.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    record(season, episode)
    // Clear ?s=&e= query params once the user navigates around inside the page
    if (searchParams.has('s') || searchParams.has('e')) {
      const next = new URLSearchParams(searchParams)
      next.delete('s')
      next.delete('e')
      setSearchParams(next, { replace: true })
    }
  }

  function playEpisode(ep: Episode) {
    play(ep.season_number, ep.episode_number)
  }

  if (!id) return null
  if (failed) return <PageError onRetry={() => setAttempt((n) => n + 1)} />
  if (!show) return <PageLoading />

  const year = (show.first_air_date || '').slice(0, 4)
  const saved = items.find((it) => it.media_type === 'tv' && it.tmdb_id === Number(id))
  const resume =
    saved?.last_season && saved.last_episode
      ? { season: saved.last_season, episode: saved.last_episode }
      : null
  const start = resume ?? (seasons[0] ? { season: seasons[0].season_number, episode: 1 } : null)
  const rating = show.vote_average ? show.vote_average.toFixed(1) : null

  return (
    <div className="min-h-svh bg-bg animate-fade-in">
      <Topbar />

      {!activeEp && <DetailHero backdropPath={show.backdrop_path} />}

      {activeEp && (
        <Player
          mediaKey={`tv-${id}-${activeEp.season}-${activeEp.episode}`}
          title={`${show.name} S${activeEp.season}E${activeEp.episode}`}
          urlFor={(source) => source.tv(id, activeEp.season, activeEp.episode)}
        >
          <EpisodeBar active={activeEp} neighbours={neighbours} onPlay={playEpisode} />
        </Player>
      )}

      <div
        className={`relative flex items-start gap-10 px-12 pb-15 animate-fade-up [animation-delay:0.1s] max-[600px]:flex-col max-[600px]:px-5 ${
          activeEp ? 'mt-0 pt-8' : 'mt-[-180px] max-[600px]:mt-[-100px]'
        }`}
      >
        <div className="shrink-0 max-[600px]:hidden">
          {IMG.poster(show.poster_path) && (
            <img
              src={IMG.poster(show.poster_path) ?? undefined}
              alt={show.name}
              className="w-40 rounded-[2px] block shadow-[0_20px_60px_rgba(0,0,0,0.7),0_0_0_1px_rgba(255,255,255,0.06)]"
            />
          )}
        </div>
        <div className={`flex-1 flex flex-col ${activeEp ? 'pt-0' : 'pt-[120px] max-[600px]:pt-0'}`}>
          <h1 className="font-heading text-[52px] font-normal leading-[1.05] tracking-[-0.01em] text-fg mb-3.5 max-[600px]:text-4xl">
            {show.name}
          </h1>
          <div className="flex flex-wrap items-center gap-3 mb-4 text-xs text-fg-muted">
            {year && <span>{year}</span>}
            {!!show.number_of_seasons && <span>{plural(show.number_of_seasons, 'Season')}</span>}
            {rating && (
              <span className="flex items-center gap-1.5 text-accent font-normal">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8 .25a.75.75 0 01.673.418l1.882 3.815 4.21.612a.75.75 0 01.416 1.279l-3.046 2.97.719 4.192a.75.75 0 01-1.088.791L8 12.347l-3.766 1.98a.75.75 0 01-1.088-.79l.72-4.194L.818 6.374a.75.75 0 01.416-1.28l4.21-.611L7.327.668A.75.75 0 018 .25z"/>
                </svg>
                {rating}
              </span>
            )}
            <GenreLinks genres={show.genres} type="tv" />
          </div>
          {show.overview && <Overview text={show.overview} />}
          <PeopleLine label="Created by" people={show.created_by ?? []} />
          <div className="flex items-center gap-2.5 self-start">
            {!activeEp && start && (
              // Until the library loads, playing S1 E1 could overwrite the saved episode.
              <PlayButton disabled={libraryLoading} onClick={() => play(start.season, start.episode)}>
                {resume ? 'Resume' : 'Play'} S{start.season} E{start.episode}
              </PlayButton>
            )}
            <HeartButton
              snapshot={{
                tmdb_id: Number(id),
                media_type: 'tv',
                title: show.name,
                poster_path: show.poster_path,
              }}
            />
          </div>
        </div>
      </div>

      <DetailSection label="Episodes">
        <div className="flex flex-wrap gap-1.5 mb-8">
          {seasons.map((s) => {
            const isActive = activeSeason === s.season_number
            return (
              <button
                key={s.season_number}
                onClick={() => setActiveSeason(s.season_number)}
                className={`bg-transparent border font-sans text-xs px-4.5 py-1.5 rounded-[2px] cursor-pointer transition-all duration-200 ${
                  isActive
                    ? 'bg-accent/10 border-accent2 text-accent'
                    : 'border-white/10 text-fg-muted hover:border-white/22 hover:text-fg'
                }`}
              >
                Season {s.season_number}
              </button>
            )
          })}
        </div>

        {loadingEps ? (
          <div className="text-fg-muted py-6 text-center text-[15px]">
            Loading episodes…
          </div>
        ) : episodesError ? (
          <div className="text-fg-muted py-6 text-center text-[15px]">
            Failed to load episodes.{' '}
            <button
              onClick={() => setEpisodesRetry((n) => n + 1)}
              className="text-accent underline-offset-2 hover:underline cursor-pointer bg-transparent border-none p-0"
            >
              Try again
            </button>
          </div>
        ) : (
          <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(200px,1fr))] max-[600px]:grid-cols-[repeat(auto-fill,minmax(150px,1fr))]">
            {episodes.map((ep) => {
              const isActive =
                activeEp?.season === ep.season_number &&
                activeEp?.episode === ep.episode_number
              const still = IMG.still(ep.still_path)
              return (
                <button
                  key={ep.id}
                  type="button"
                  onClick={() => playEpisode(ep)}
                  className={`episode-card text-left relative cursor-pointer rounded-[2px] overflow-hidden bg-bg2 border transition-[border-color,transform,box-shadow] duration-250 hover:translate-y-[-3px] hover:border-white/10 hover:shadow-[0_12px_40px_rgba(0,0,0,0.5)] focus-visible:outline-none focus-visible:border-accent ${
                    isActive
                      ? 'is-active border-accent2 shadow-[0_0_0_1px_var(--color-accent2)]'
                      : 'border-white/4'
                  }`}
                >
                  <div className="relative aspect-video bg-bg3 overflow-hidden">
                    {still ? (
                      <img
                        src={still}
                        alt={ep.name}
                        className="size-full object-cover block transition-transform duration-400 saturate-[0.8] [.episode-card:hover_&]:scale-[1.04] [.episode-card:hover_&]:saturate-100"
                      />
                    ) : (
                      <div className="size-full bg-linear-to-br from-bg2 to-bg3 flex items-center justify-center" />
                    )}
                    <span className="ep-play-icon" />
                  </div>
                  <div className="flex flex-col gap-1 px-3.5 pt-3 pb-3.5">
                    <span className="text-[14px] text-accent">
                      E{ep.episode_number}
                    </span>
                    <span className="text-[15px] font-normal text-fg leading-tight">
                      {ep.name}
                    </span>
                    {!!ep.runtime && (
                      <span className="text-[14px] text-fg-muted font-light">{ep.runtime} min</span>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </DetailSection>

      {(show.credits?.cast.length ?? 0) > 0 && (
        <DetailSection label="Cast">
          <CastRow cast={show.credits?.cast ?? []} />
        </DetailSection>
      )}

      {(show.recommendations?.length ?? 0) > 0 && (
        <DetailSection label="More like this">
          <PosterGrid>
            {show.recommendations?.slice(0, SHORT_GRID_SIZE).map((item) => (
              <ResultCard key={resultKey(item)} item={item} className={shortGridItem} />
            ))}
          </PosterGrid>
        </DetailSection>
      )}
    </div>
  )
}
