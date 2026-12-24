import type { LibraryRow } from '../lib/database.types'

/** "S1 · E2" for a show with a saved episode, otherwise null. */
export function resumeLabel(it: LibraryRow): string | null {
  return it.media_type === 'tv' && it.last_season && it.last_episode
    ? `S${it.last_season} · E${it.last_episode}`
    : null
}

/** Link to the title, opening a show at its saved episode. */
export function resumeHref(it: LibraryRow): string {
  const path = `/${it.media_type}/${it.tmdb_id}`
  return resumeLabel(it) ? `${path}?s=${it.last_season}&e=${it.last_episode}` : path
}
