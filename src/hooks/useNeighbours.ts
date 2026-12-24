import { useEffect, useState } from 'react'
import { getSeason } from '../api'
import { findNeighbours, type Neighbours } from '../episodes'
import type { ActiveEpisode, SeasonSummary } from '../types'

const NONE: Neighbours = {}

/** The playing episode with the ones before and after it; empty until they load. */
export function useNeighbours(
  id: string | undefined,
  seasons: SeasonSummary[],
  active: ActiveEpisode | null,
): Neighbours {
  const [loaded, setLoaded] = useState<{ key: string; neighbours: Neighbours } | null>(null)
  const season = active?.season
  const episode = active?.episode
  const key = `${id}|${season}|${episode}`

  useEffect(() => {
    if (!id || season === undefined || episode === undefined) return
    const controller = new AbortController()
    findNeighbours(
      seasons.map((s) => s.season_number),
      season,
      episode,
      async (n) => (await getSeason(id, n, controller.signal)).episodes ?? [],
      new Date().toISOString().slice(0, 10),
    )
      .then((neighbours) => {
        if (!controller.signal.aborted) setLoaded({ key, neighbours })
      })
      .catch(() => {})
    return () => controller.abort()
  }, [id, seasons, season, episode, key])

  return loaded?.key === key ? loaded.neighbours : NONE
}
