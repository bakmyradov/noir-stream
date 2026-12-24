import type { MediaType } from '../types'

export interface LibraryRow {
  user_id: string
  tmdb_id: number
  media_type: MediaType
  favorited: boolean
  last_opened_at: string | null
  last_season: number | null
  last_episode: number | null
  title: string | null
  poster_path: string | null
}
