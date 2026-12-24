import type { Episode } from './types'

export interface Neighbours {
  current?: Episode
  previous?: Episode
  next?: Episode
}

/**
 * The episodes either side of the one playing, crossing into the seasons before and after.
 * Works from TMDB's own episode lists because some shows keep counting across seasons.
 * An episode that hasn't aired yet is not offered as `next`.
 */
export async function findNeighbours(
  seasons: number[],
  season: number,
  episode: number,
  loadSeason: (season: number) => Promise<Episode[]>,
  today: string,
): Promise<Neighbours> {
  const episodes = await loadSeason(season)
  const i = episodes.findIndex((e) => e.episode_number === episode)
  const s = seasons.indexOf(season)
  if (i === -1 || s === -1) return {}
  // A neighbouring season that fails to load shouldn't hide the episodes we do have.
  const load = (n: number | undefined) =>
    n === undefined ? Promise.resolve([]) : loadSeason(n).catch((): Episode[] => [])

  const previous = episodes[i - 1] ?? (await load(seasons[s - 1])).at(-1)
  const next = episodes[i + 1] ?? (await load(seasons[s + 1]))[0]
  return {
    current: episodes[i],
    previous,
    next: next?.air_date && next.air_date > today ? undefined : next,
  }
}
