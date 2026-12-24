import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../auth/useAuth'
import type { LibraryRow, MediaType } from '../lib/database.types'
import { writeChange } from './writeChange'

export interface LibraryItemSnapshot {
  tmdb_id: number
  media_type: MediaType
  title: string | null
  poster_path: string | null
}

export interface LibraryContextValue {
  items: LibraryRow[]
  loading: boolean
  isFavorited: (tmdbId: number, mediaType: MediaType) => boolean
  getItem: (tmdbId: number, mediaType: MediaType) => LibraryRow | undefined
  toggleFavorite: (snap: LibraryItemSnapshot) => Promise<void>
  recordOpen: (snap: LibraryItemSnapshot) => Promise<void>
  recordEpisode: (
    snap: LibraryItemSnapshot,
    season: number,
    episode: number,
  ) => Promise<void>
  removeFromHistory: (tmdbId: number, mediaType: MediaType) => Promise<void>
  clearHistory: () => Promise<void>
}

// eslint-disable-next-line react-refresh/only-export-components
export const LibraryContext = createContext<LibraryContextValue | null>(null)

function rowKey(tmdbId: number, mediaType: MediaType) {
  return `${mediaType}:${tmdbId}`
}

export function LibraryProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [items, setItems] = useState<LibraryRow[]>([])
  const [loading, setLoading] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)
  // Supabase sends a new user object on every tab focus; only a different id is a new user.
  const userId = user?.id

  useEffect(() => {
    if (!userId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setItems([])
      return
    }
    let cancelled = false
    setLoading(true)
    supabase
      .from('library')
      .select('*')
      .eq('user_id', userId)
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) {
          console.error('library load failed', error)
          setItems([])
        } else {
          setItems((data ?? []) as LibraryRow[])
        }
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [userId])

  const indexed = useMemo(() => {
    const map = new Map<string, LibraryRow>()
    for (const row of items) map.set(rowKey(row.tmdb_id, row.media_type), row)
    return map
  }, [items])

  const upsertLocal = useCallback((row: LibraryRow) => {
    setItems((prev) => {
      const idx = prev.findIndex(
        (r) => r.tmdb_id === row.tmdb_id && r.media_type === row.media_type,
      )
      if (idx === -1) return [...prev, row]
      const next = prev.slice()
      next[idx] = row
      return next
    })
  }, [])

  const removeLocal = useCallback((tmdbId: number, mediaType: MediaType) => {
    setItems((prev) =>
      prev.filter((r) => !(r.tmdb_id === tmdbId && r.media_type === mediaType)),
    )
  }, [])

  function reportFailure(message: string, error: unknown) {
    console.error(message, error)
    setSaveFailed(true)
  }

  async function save(snap: LibraryItemSnapshot, change: Partial<LibraryRow>) {
    if (!userId) return
    setSaveFailed(false)
    const existing = indexed.get(rowKey(snap.tmdb_id, snap.media_type))
    const changed = {
      title: snap.title ?? existing?.title ?? null,
      poster_path: snap.poster_path ?? existing?.poster_path ?? null,
      ...change,
    }
    const row: LibraryRow = {
      user_id: userId,
      tmdb_id: snap.tmdb_id,
      media_type: snap.media_type,
      favorited: false,
      last_opened_at: null,
      last_season: null,
      last_episode: null,
      ...existing,
      ...changed,
    }
    upsertLocal(row)
    const error = await writeChange(supabase, row, changed)
    if (error) {
      reportFailure('library save failed', error)
      if (existing) upsertLocal(existing)
      else removeLocal(snap.tmdb_id, snap.media_type)
    }
  }

  const value: LibraryContextValue = {
    items,
    loading,
    isFavorited(tmdbId, mediaType) {
      return indexed.get(rowKey(tmdbId, mediaType))?.favorited ?? false
    },
    getItem(tmdbId, mediaType) {
      return indexed.get(rowKey(tmdbId, mediaType))
    },
    async toggleFavorite(snap) {
      if (!user) return
      const existing = indexed.get(rowKey(snap.tmdb_id, snap.media_type))
      const nextFavorited = !(existing?.favorited ?? false)

      // If unfavoriting and the row has no last_opened_at, delete it instead of leaving an empty row
      if (existing && !nextFavorited && !existing.last_opened_at) {
        removeLocal(snap.tmdb_id, snap.media_type)
        const { error } = await supabase
          .from('library')
          .delete()
          .eq('user_id', user.id)
          .eq('tmdb_id', snap.tmdb_id)
          .eq('media_type', snap.media_type)
        if (error) {
          reportFailure('library delete failed', error)
          if (existing) upsertLocal(existing)
        }
        return
      }

      await save(snap, { favorited: nextFavorited })
    },
    async recordOpen(snap) {
      await save(snap, { last_opened_at: new Date().toISOString() })
    },
    async recordEpisode(snap, season, episode) {
      await save(snap, {
        last_opened_at: new Date().toISOString(),
        last_season: season,
        last_episode: episode,
      })
    },
    async removeFromHistory(tmdbId, mediaType) {
      if (!user) return
      const existing = indexed.get(rowKey(tmdbId, mediaType))
      if (!existing?.last_opened_at) return

      // Favorited rows stay in the watchlist — only wipe the watch progress
      if (existing.favorited) {
        await save(existing, { last_opened_at: null, last_season: null, last_episode: null })
        return
      }

      removeLocal(tmdbId, mediaType)
      const { error } = await supabase
        .from('library')
        .delete()
        .eq('user_id', user.id)
        .eq('tmdb_id', tmdbId)
        .eq('media_type', mediaType)
      if (error) {
        reportFailure('library delete failed', error)
        upsertLocal(existing)
      }
    },
    async clearHistory() {
      if (!user) return
      const prev = items
      setItems((cur) =>
        cur
          .filter((r) => r.favorited)
          .map((r) =>
            r.last_opened_at
              ? { ...r, last_opened_at: null, last_season: null, last_episode: null }
              : r,
          ),
      )
      const [del, upd] = await Promise.all([
        supabase
          .from('library')
          .delete()
          .eq('user_id', user.id)
          .eq('favorited', false),
        supabase
          .from('library')
          .update({ last_opened_at: null, last_season: null, last_episode: null })
          .eq('user_id', user.id)
          .eq('favorited', true),
      ])
      if (del.error || upd.error) {
        reportFailure('library clear history failed', del.error ?? upd.error)
        setItems(prev)
      }
    },
  }

  return (
    <LibraryContext.Provider value={value}>
      {children}
      {saveFailed && (
        <div
          role="alert"
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[200] flex items-center gap-4 w-max max-w-[calc(100vw-40px)] px-4 py-3 rounded-[2px] border border-red-500/30 bg-[#12121d] text-[12px] tracking-[0.04em] text-red-300/90"
        >
          Couldn’t save to your library. Check your connection and try again.
          <button
            type="button"
            onClick={() => setSaveFailed(false)}
            className="bg-transparent border-none p-0 text-[11px] tracking-[0.12em] uppercase text-fg-muted cursor-pointer hover:text-fg"
          >
            Dismiss
          </button>
        </div>
      )}
    </LibraryContext.Provider>
  )
}
